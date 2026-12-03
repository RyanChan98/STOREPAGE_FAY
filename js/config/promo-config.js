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
    includedAccessories: Object.freeze([
        'Free water line',
        'Free washer hoses',
        'Free dryer power cord'
    ]),
    excludedAccessories: Object.freeze(['Dryer vent ducts']),
    localDeliveryInstallation: 'Installation is free with the purchase of store accessories. Dishwasher installation is unavailable.'
});

export const CATEGORY_PROMOTION_LABELS = Object.freeze({
    washers: LAUNDRY_PROMOTION.label,
    dryers: LAUNDRY_PROMOTION.label,
    refrigerators: REFRIGERATOR_PROMOTION.label
});
