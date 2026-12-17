export const LIVE_INVENTORY_ENABLED = false;

export const TOP_BAR_ANNOUNCEMENT = Object.freeze({
    label: 'APPLIANCES 4 LESS FAYETTEVILLE',
    message: 'Call the showroom for current prices and availability.'
});

export const LAUNDRY_PROMOTION = Object.freeze({
    label: 'OPEN-BOX WASHERS & DRYERS // $50 OFF EACH UNIT',
    unitDiscountDollars: 50,
    washerDryerSetDiscount: null,
    selectSingleWasherBonus: 'Free upgrade to a 3-year warranty on select single washers.'
});

export const REFRIGERATOR_PROMOTION = Object.freeze({
    label: 'Qualifying refrigerators',
    savingsLabel: 'Save up to 60% on select appliances',
    qualifyingExclusion: '2-door compact and top-freezer models',
    storeCredit: Object.freeze({
        amountDollars: 100,
        label: '$100 Store Credit',
        minimumPrice: null,
        appliesTo: 'Any other item in store'
    }),
    extendedWarrantyDiscountPercent: 50
});

export const ACCESSORY_AND_DELIVERY_PROMOTION = Object.freeze({
    includedAccessories: Object.freeze([]),
    excludedAccessories: Object.freeze(['Refrigerator water line', 'Washer hoses', 'Dryer power cord', 'Dryer vent (5 ft)', 'Heavy-duty dryer vent (8 ft)', 'Electric range power cord', 'Dishwasher installation kit']),
    localDeliveryInstallation: 'Basic installation is free only with local delivery and purchase of the required accessories from our store. Dishwashers are delivery only.'
});

export const CATEGORY_PROMOTION_LABELS = Object.freeze({
    washers: LAUNDRY_PROMOTION.label,
    dryers: LAUNDRY_PROMOTION.label,
    refrigerators: REFRIGERATOR_PROMOTION.label
});
