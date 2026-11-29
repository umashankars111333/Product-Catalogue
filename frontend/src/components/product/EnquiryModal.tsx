import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardFooter } from '../ui/Card';
import { Product } from '../../types/product';
import { useEnquiryStore } from '../../stores/enquiry.store';

const enquirySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type EnquiryFormData = z.infer<typeof enquirySchema>;

interface EnquiryModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EnquiryModal({ product, isOpen, onClose }: EnquiryModalProps) {
  const { submitEnquiry, isSubmitting, error, successMessage, clearMessages } = useEnquiryStore();

  const form = useForm<EnquiryFormData>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      message: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      clearMessages();
    }
  }, [isOpen, clearMessages]);

  const handleSubmit = async (data: EnquiryFormData) => {
    if (!product) return;

    await submitEnquiry({
      ...data,
      productId: product.id,
      productTitle: product.title,
    });
  };

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <Card className="shadow-xl">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle id="enquiry-title" className="text-lg">Enquire About Product</CardTitle>
              <p className="text-sm text-gray-600 mt-1">{product.title}</p>
            </div>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
              aria-label="Close enquiry form"
            >
              <X className="h-5 w-5" />
            </button>
          </CardHeader>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5 p-6">
            {successMessage && (
              <div className="p-4 rounded-lg bg-green-50 border border-green-200 flex items-center gap-3 text-green-700" role="alert">
                <CheckCircle className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-medium">Enquiry Submitted!</p>
                  <p className="text-sm">{successMessage}</p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
                {error}
              </div>
            )}

            {!successMessage && (
              <>
                <Input
                  label="Full Name"
                  placeholder="John Doe"
                  error={form.formState.errors.name?.message}
                  {...form.register('name')}
                />

                <Input
                  label="Email Address"
                  type="email"
                  placeholder="john@example.com"
                  error={form.formState.errors.email?.message}
                  {...form.register('email')}
                />

                <Input
                  label="Phone Number (Optional)"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  error={form.formState.errors.phone?.message}
                  {...form.register('phone')}
                />

                <Textarea
                  label="Message"
                  placeholder="I'm interested in this product. Please provide more details about..."
                  rows={4}
                  error={form.formState.errors.message?.message}
                  {...form.register('message')}
                />

                <CardFooter className="flex gap-3 pt-0 border-t">
                  <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" isLoading={isSubmitting} className="flex-1">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    ) : (
                      'Submit Enquiry'
                    )}
                  </Button>
                </CardFooter>
              </>
            )}

            {successMessage && (
              <CardFooter className="pt-0 border-t">
                <Button variant="secondary" onClick={onClose} className="w-full">
                  Close
                </Button>
              </CardFooter>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}