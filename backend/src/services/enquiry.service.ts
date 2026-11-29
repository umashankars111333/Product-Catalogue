import { v4 as uuidv4 } from 'uuid';
import { EnquiryInput, EnquiryResponse } from '../types/product';

interface StoredEnquiry extends EnquiryInput {
  id: string;
  createdAt: Date;
  status: 'pending' | 'sent' | 'failed';
}

const enquiries: StoredEnquiry[] = [];

class EnquiryService {
  async submitEnquiry(data: EnquiryInput): Promise<EnquiryResponse> {
    const enquiry: StoredEnquiry = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      status: 'pending',
    };

    enquiries.push(enquiry);

    console.log('📧 NEW ENQUIRY RECEIVED:');
    console.log('========================');
    console.log(`Enquiry ID: ${enquiry.id}`);
    console.log(`Product: ${enquiry.productTitle} (ID: ${enquiry.productId})`);
    console.log(`Customer: ${enquiry.name} <${enquiry.email}>`);
    console.log(`Phone: ${enquiry.phone || 'Not provided'}`);
    console.log(`Message: ${enquiry.message}`);
    console.log(`Timestamp: ${enquiry.createdAt.toISOString()}`);
    console.log('========================');

    await this.simulateEmailSend(enquiry);

    enquiry.status = 'sent';

    return {
      success: true,
      message: 'Thank you for your enquiry! Our sales team will contact you within 24 hours.',
      enquiryId: enquiry.id,
    };
  }

  private async simulateEmailSend(enquiry: StoredEnquiry): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const emailContent = `
To: sales@company.com
Subject: New Product Enquiry - ${enquiry.productTitle}

Product: ${enquiry.productTitle} (ID: ${enquiry.productId})
Customer: ${enquiry.name}
Email: ${enquiry.email}
Phone: ${enquiry.phone || 'Not provided'}

Message:
${enquiry.message}

---
Enquiry ID: ${enquiry.id}
Submitted: ${enquiry.createdAt.toISOString()}
    `.trim();

    console.log('📬 SIMULATED EMAIL SENT:');
    console.log(emailContent);
    console.log('---');
  }

  async getEnquiries(): Promise<StoredEnquiry[]> {
    return [...enquiries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getEnquiryById(id: string): Promise<StoredEnquiry | null> {
    return enquiries.find((e) => e.id === id) || null;
  }
}

export const enquiryService = new EnquiryService();