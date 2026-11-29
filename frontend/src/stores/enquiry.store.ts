import { create } from 'zustand';
import type { EnquiryForm, EnquiryResponse } from '../types/product';
import { enquiryApi } from '../services/api';

interface EnquiryState {
  isSubmitting: boolean;
  error: string | null;
  successMessage: string | null;
  lastSubmission: EnquiryResponse | null;

  submitEnquiry: (data: EnquiryForm) => Promise<EnquiryResponse>;
  clearMessages: () => void;
}

export const useEnquiryStore = create<EnquiryState>((set) => ({
  isSubmitting: false,
  error: null,
  successMessage: null,
  lastSubmission: null,

  submitEnquiry: async (data: EnquiryForm) => {
    set({ isSubmitting: true, error: null, successMessage: null });
    try {
      const response = await enquiryApi.submit(data);
      set({
        isSubmitting: false,
        successMessage: response.data.message,
        lastSubmission: response.data,
      });
      return response.data;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit enquiry';
      set({ isSubmitting: false, error: message });
      throw error;
    }
  },

  clearMessages: () => set({ error: null, successMessage: null, lastSubmission: null }),
}));