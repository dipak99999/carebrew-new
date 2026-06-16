"""
Loads medicine data into MySQL `meds` database.

Sources:
  - RxNorm (NIH)  -> generic names + brand names
  - OpenFDA       -> dosage / indication / route
  - 1mg (scrape)  -> Indian brand names (optional, --indian)

Usage:
    python load_meds.py                # core load (RxNorm + OpenFDA)
    python load_meds.py --indian       # also scrape 1mg for Indian brands
    python load_meds.py --drugs paracetamol,ibuprofen
"""

import argparse
import os
import re
import sys
import time
from typing import Optional

import mysql.connector
import requests
from bs4 import BeautifulSoup

DB_CONFIG = {
    "host": os.getenv("MEDS_DB_HOST", "localhost"),
    "port": int(os.getenv("MEDS_DB_PORT", "3306")),
    "user": os.getenv("MEDS_DB_USER", "root"),
    "password": os.getenv("MEDS_DB_PASSWORD", "Manas@262002"),
    "database": os.getenv("MEDS_DB_NAME", "meds"),
}

DEFAULT_DRUGS = [
    "paracetamol", "ibuprofen", "amoxicillin", "metformin", "aspirin",
    "cetirizine", "azithromycin", "pantoprazole", "atorvastatin", "amlodipine",
    "omeprazole", "ciprofloxacin", "diclofenac", "losartan", "telmisartan",
    "ranitidine", "domperidone", "montelukast", "salbutamol", "levothyroxine",
    "clopidogrel", "rosuvastatin", "metoprolol", "glimepiride", "sitagliptin",
]

RXNORM_URL = "https://rxnav.nlm.nih.gov/REST/drugs.json"
OPENFDA_URL = "https://api.fda.gov/drug/label.json"
ONEMG_SEARCH = "https://www.1mg.com/search/all"


def connect_db():
    try:
        return mysql.connector.connect(**DB_CONFIG)
    except mysql.connector.Error as e:
        sys.exit(f"DB connection failed: {e}\nSet MEDS_DB_PASSWORD env var or edit DB_CONFIG.")


def fetch_rxnorm(drug_name: str) -> dict:
    r = requests.get(RXNORM_URL, params={"name": drug_name}, timeout=15)
    r.raise_for_status()
    return r.json()


def extract_brands(rxnorm_data: dict) -> set[str]:
    brands: set[str] = set()
    for group in rxnorm_data.get("drugGroup", {}).get("conceptGroup", []):
        if group.get("tty") in ("BN", "SBD"):
            for c in group.get("conceptProperties", []):
                name = c.get("name", "").strip()
                if name:
                    brands.add(name.split()[0])
    return brands


def fetch_openfda(drug_name: str) -> Optional[dict]:
    try:
        r = requests.get(
            OPENFDA_URL,
            params={"search": f"openfda.generic_name:{drug_name}", "limit": 1},
            timeout=15,
        )
        if r.status_code == 404:
            return None
        r.raise_for_status()
        results = r.json().get("results", [])
        return results[0] if results else None
    except requests.RequestException as e:
        print(f"  OpenFDA error: {e}")
        return None


def parse_strength(text: str) -> Optional[str]:
    m = re.search(r"(\d+\.?\d*)\s*(mg|mcg|g|ml|iu)", text, re.IGNORECASE)
    return f"{m.group(1)}{m.group(2).lower()}" if m else None


def upsert_drug(cur, generic_name: str, drug_class: Optional[str] = None) -> int:
    cur.execute(
        "INSERT IGNORE INTO drugs (generic_name, drug_class) VALUES (%s, %s)",
        (generic_name.title(), drug_class),
    )
    cur.execute("SELECT id FROM drugs WHERE generic_name=%s", (generic_name.title(),))
    return cur.fetchone()[0]


def insert_brand(cur, brand_name: str, drug_id: int, manufacturer: Optional[str] = None,
                 strength: Optional[str] = None, form: str = "tablet") -> int:
    cur.execute(
        """SELECT id FROM brands WHERE brand_name=%s AND drug_id=%s LIMIT 1""",
        (brand_name, drug_id),
    )
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute(
        """INSERT INTO brands (brand_name, manufacturer, drug_id, strength, form)
           VALUES (%s, %s, %s, %s, %s)""",
        (brand_name, manufacturer, drug_id, strength, form),
    )
    return cur.lastrowid


def insert_dosage(cur, brand_id: int, indication: str, dose: str,
                  frequency: str, route: str, notes: str):
    cur.execute(
        """INSERT INTO dosages (brand_id, indication, dose_amount, frequency, route, notes)
           VALUES (%s, %s, %s, %s, %s, %s)""",
        (brand_id, indication[:255], dose[:50], frequency[:100], route[:50], notes[:1000]),
    )


def scrape_1mg(drug_name: str) -> list[dict]:
    """Best-effort scrape of 1mg search results. Respect ToS — keep low volume."""
    headers = {"User-Agent": "Mozilla/5.0 (medsloader/1.0)"}
    try:
        r = requests.get(ONEMG_SEARCH, params={"name": drug_name},
                         headers=headers, timeout=15)
        r.raise_for_status()
    except requests.RequestException as e:
        print(f"  1mg fetch failed: {e}")
        return []

    soup = BeautifulSoup(r.text, "html.parser")
    results = []
    for card in soup.select("div.style__product-box___liepi, div[class*='ProductCard']")[:10]:
        name_el = card.select_one("[class*='ProductTitle'], [class*='product-title']")
        mfr_el = card.select_one("[class*='manufacturer'], [class*='Manufacturer']")
        if not name_el:
            continue
        full_name = name_el.get_text(strip=True)
        results.append({
            "brand_name": full_name.split()[0],
            "manufacturer": mfr_el.get_text(strip=True) if mfr_el else None,
            "strength": parse_strength(full_name),
            "full": full_name,
        })
    return results


def load_drug(cur, drug_name: str, scrape_indian: bool = False):
    print(f"\n>>> {drug_name}")

    rx = fetch_rxnorm(drug_name)
    drug_id = upsert_drug(cur, drug_name)
    print(f"   drug_id={drug_id}")

    brands = extract_brands(rx)
    print(f"   RxNorm brands: {len(brands)}")
    brand_ids = []
    for b in brands:
        bid = insert_brand(cur, b, drug_id)
        brand_ids.append(bid)

    if scrape_indian:
        indian = scrape_1mg(drug_name)
        print(f"   1mg brands: {len(indian)}")
        for item in indian:
            bid = insert_brand(
                cur,
                item["brand_name"],
                drug_id,
                manufacturer=item["manufacturer"],
                strength=item["strength"],
            )
            brand_ids.append(bid)

    fda = fetch_openfda(drug_name)
    if fda and brand_ids:
        indication = " ".join(fda.get("indications_and_usage", [""]))
        dose_text = " ".join(fda.get("dosage_and_administration", [""]))
        route_list = fda.get("openfda", {}).get("route", [])
        route = route_list[0] if route_list else "oral"
        dose = parse_strength(dose_text) or "see label"
        for bid in brand_ids[:5]:
            insert_dosage(
                cur,
                brand_id=bid,
                indication=indication or "",
                dose=dose,
                frequency="see label",
                route=route.lower(),
                notes=dose_text,
            )
        print(f"   dosages inserted for {min(5, len(brand_ids))} brands")
    else:
        print("   no OpenFDA data")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--drugs", help="Comma-separated drug list (overrides defaults)")
    parser.add_argument("--indian", action="store_true", help="Also scrape 1mg for Indian brands")
    parser.add_argument("--sleep", type=float, default=1.0, help="Seconds between drugs")
    args = parser.parse_args()

    drugs = [d.strip() for d in args.drugs.split(",")] if args.drugs else DEFAULT_DRUGS

    conn = connect_db()
    cur = conn.cursor()

    for name in drugs:
        try:
            load_drug(cur, name, scrape_indian=args.indian)
            conn.commit()
        except requests.RequestException as e:
            print(f"   network error: {e}")
            conn.rollback()
        except mysql.connector.Error as e:
            print(f"   DB error: {e}")
            conn.rollback()
        time.sleep(args.sleep)

    cur.execute("SELECT COUNT(*) FROM drugs")
    d_count = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM brands")
    b_count = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM dosages")
    dose_count = cur.fetchone()[0]

    print(f"\nDone. drugs={d_count}  brands={b_count}  dosages={dose_count}")

    cur.close()
    conn.close()


if __name__ == "__main__":
    main()
