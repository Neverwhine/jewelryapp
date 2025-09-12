import { initPaymentSheet, presentPaymentSheet } from '@stripe/stripe-react-native';
import { SubscriptionPlan, PaymentIntent } from '@/types';
import { baseAPI } from '@/services/api/baseAPI';

class StripeService {
  async createPaymentIntent(amount: number, currency = 'usd'): Promise<PaymentIntent> {
    const response = await baseAPI.post<PaymentIntent>('/payments/create-intent', {
      amount,
      currency,
    });
    return response.data;
  }

  async createSubscription(planId: string): Promise<PaymentIntent> {
    const response = await baseAPI.post<PaymentIntent>('/payments/create-subscription', {
      planId,
    });
    return response.data;
  }

  async initializePaymentSheet(
    paymentIntentClientSecret: string,
    merchantDisplayName = 'Jewelry Design App'
  ): Promise<void> {
    const { error } = await initPaymentSheet({
      merchantDisplayName,
      paymentIntentClientSecret,
      allowsDelayedPaymentMethods: true,
      defaultBillingDetails: {
        name: 'Jane Doe',
      },
    });

    if (error) {
      throw new Error(`Error initializing payment sheet: ${error.message}`);
    }
  }

  async presentPaymentSheet(): Promise<boolean> {
    const { error } = await presentPaymentSheet();

    if (error) {
      if (error.code === 'Canceled') {
        // User canceled the payment
        return false;
      } else {
        throw new Error(`Error presenting payment sheet: ${error.message}`);
      }
    }

    return true;
  }

  async processPayment(amount: number, currency = 'usd'): Promise<boolean> {
    try {
      // Create payment intent
      const paymentIntent = await this.createPaymentIntent(amount, currency);
      
      // Initialize payment sheet
      await this.initializePaymentSheet(paymentIntent.id);
      
      // Present payment sheet
      const success = await this.presentPaymentSheet();
      
      return success;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  async processSubscription(planId: string): Promise<boolean> {
    try {
      // Create subscription
      const subscription = await this.createSubscription(planId);
      
      // Initialize payment sheet
      await this.initializePaymentSheet(subscription.id);
      
      // Present payment sheet
      const success = await this.presentPaymentSheet();
      
      return success;
    } catch (error) {
      console.error('Subscription processing error:', error);
      throw error;
    }
  }

  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    const response = await baseAPI.get<SubscriptionPlan[]>('/payments/plans');
    return response.data;
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    await baseAPI.post('/payments/cancel-subscription', { subscriptionId });
  }
}

export const stripeService = new StripeService();
