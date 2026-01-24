import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '@/lib/api';
import { appointmentsSocket } from '@/lib/websocket';
import type { CreateAppointmentDto, UpdateAppointmentDto } from '@/lib/api';
import { useEffect } from 'react';
import { toast } from 'sonner';

export const useAppointments = (query: any = {}) => {
  const queryClient = useQueryClient();

  const queryResult = useQuery({
    queryKey: ['appointments', query],
    queryFn: () => appointmentsService.findAll(query),
  });

  // Setup WebSocket listeners for real-time updates
  useEffect(() => {
    const handleAppointmentUpdate = (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.info('Appointment updated', {
        description: `Appointment has been ${data.status}`,
      });
    };

    appointmentsSocket.connect();
    appointmentsSocket.on('appointment.updated', handleAppointmentUpdate);
    appointmentsSocket.on('appointment.cancelled', handleAppointmentUpdate);

    return () => {
      appointmentsSocket.off('appointment.updated', handleAppointmentUpdate);
      appointmentsSocket.off('appointment.cancelled', handleAppointmentUpdate);
    };
  }, [queryClient]);

  return queryResult;
};

export const useAppointment = (id: string) => {
  return useQuery({
    queryKey: ['appointments', id],
    queryFn: () => appointmentsService.findOne(id),
    enabled: !!id,
  });
};

export const useCreateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAppointmentDto) => appointmentsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create appointment');
    },
  });
};

export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAppointmentDto }) =>
      appointmentsService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['appointments', variables.id] });
      toast.success('Appointment updated');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update appointment');
    },
  });
};

export const useConfirmAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.confirm(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment confirmed');
    },
  });
};

export const useCancelAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      appointmentsService.cancel(id, { cancellationReason: reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment cancelled');
    },
  });
};

export const useStartAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.start(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment started');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to start appointment');
    },
  });
};

export const useCompleteAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      appointmentsService.complete(id, { completionNotes: notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment completed');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to complete appointment');
    },
  });
};
