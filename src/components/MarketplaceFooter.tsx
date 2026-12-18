import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BrandLogoMark } from './MarketplaceHeader';

export const MarketplaceFooter: React.FC = () => {
  const { navigate } = useMarketplace();

  return (
    <footer id="footer" className="bg-neutral text-on-primary border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <BrandLogoMark size="sm" />
            <span className="font-headline text-title-lg text-on-primary">
              Naresh Bhai Shopping
            </span>
          </div>
          <p className="font-body text-body-sm text-on-primary/85 max-w-md">
            India&apos;s trusted footwear shopping destination for men&apos;s shoes, women&apos;s sandals &amp; heels, kids footwear, sports shoes, and verified B2B wholesale collections.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-title text-body-md font-semibold text-on-primary mb-1">
            Business &amp; Growth
          </h3>
          <button
            type="button"
            onClick={() => navigate('register')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Business Registration (B2B)
          </button>
          <button
            type="button"
            onClick={() => navigate('seller')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Seller &amp; Wholesale Portal
          </button>
          <button
            type="button"
            onClick={() => navigate('verification')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Seller KYC Verification
          </button>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Admin Control Center
          </button>
          <button
            type="button"
            onClick={() => navigate('marketing')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Shopping Rewards &amp; Referrals
          </button>
          <button
            type="button"
            onClick={() => navigate('drive')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Google Drive Business Vault
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-title text-body-md font-semibold text-on-primary mb-1">
            Shop &amp; Support
          </h3>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            All 10 Footwear Categories
          </button>
          <button
            type="button"
            onClick={() => navigate('deals')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Best Deals &amp; Special Offers
          </button>
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Orders &amp; Delivery Tracking
          </button>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Contact Us &amp; Offices
          </button>
          <button
            type="button"
            onClick={() => navigate('support')}
            className="text-left font-body text-body-sm text-on-primary/85 hover:text-accent transition-colors"
          >
            Customer Support &amp; FAQs
          </button>
        </div>
      </div>

      <div className="border-t border-secondary/30 py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="font-label text-label-sm text-on-primary/80">
            © 2026 Naresh Bhai Shopping. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => navigate('support')}
            className="font-label text-label-sm text-on-primary/80 hover:text-accent transition-colors"
          >
            Return Policy · Privacy Policy · Terms &amp; Conditions
          </button>
        </div>
      </div>
    </footer>
  );
};
