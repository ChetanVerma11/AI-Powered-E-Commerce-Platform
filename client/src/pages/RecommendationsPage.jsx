import React from 'react';
import { RecommendationSection } from '../components/RecommendationSection';

export const RecommendationsPage = () => {
  return (
    <div className="container-page py-4 sm:py-6">
      <RecommendationSection
        title="Personalized Recommendations"
        subtitle="Ranked using your browsing history, wishlist, cart, past orders, and top-rated catalog matches."
        limit={12}
        showAllLink={false}
      />
    </div>
  );
};

export default RecommendationsPage;
