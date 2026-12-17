import React from "react";
import PosterGenerator from "./posterGenerator";

const CampaignPage = ({ onUseInCampaign }) => {
  return (
    <div className="w-full min-w-0">
      <PosterGenerator onUseInCampaign={onUseInCampaign} />
    </div>
  );
};

export default CampaignPage;
