export const JOURNEY_CHAPTERS = [
    {start:-5, pose:-5, still:'retail', title:['From stock','to showroom.'], place:'Superstore receiving',
        caption:'Follow one refrigerator from a big-box receiving dock to our sales floor. See where the dent happened and how we test it before it goes on display.',
        alt:'The delivery flatbed arrives at the appliance superstore.'},
    {start:2.8, pose:4.65, still:'impact', title:['A dent at','the dock.'], place:'Retailer unloading bay',
        caption:'During unloading, the right side of the carton catches a dock guard. The packaging buckles where it hits.',
        alt:'The corner of the boxed refrigerator meets the dock guard.'},
    {start:6.4, pose:8.65, still:'grading', title:['Opened and','graded.'], place:'Retailer stockroom',
        caption:'Under the carton is a dent in the steel side panel. The retailer records the condition and returns the refrigerator to stock as open-box.',
        alt:'The carton opens to reveal a dent on the side of the refrigerator.'},
    {start:10.3, pose:13.9, still:'loading', title:['Into the','trailer.'], place:'Freight pickup',
        caption:'A freight truck backs up to the dock. Its side curtain lifts and the pallet jack rolls the tagged refrigerator aboard.',
        alt:'The tagged refrigerator is loaded through the open side of the trailer.'},
    {start:16, pose:18.9, still:'freight', title:['Bound for','Fayetteville.'], place:'Direct to our warehouse',
        caption:'The same refrigerator travels directly from retailer inventory to the Appliances 4 Less warehouse in Fayetteville.',
        alt:'An Appliances 4 Less freight truck travels past the warehouse district.'},
    {start:20.9, pose:28.8, still:'testing', title:['Every check','must pass.'], place:'Appliances 4 Less test bench',
        caption:'We check power, controls and cooling. The bench displays PASS only after all three function tests succeed.',
        alt:'The refrigerator sits beside the test bench with three completed checks.'},
    {start:29.8, pose:38.8, still:'showroom', title:['Ready for','your home.'], place:'Fayetteville showroom',
        caption:'Once it passes every function check, the refrigerator moves to our showroom. Call or text us for available models and today’s prices.',
        alt:'The refrigerator stands beside its inspection ticket in the Appliances 4 Less showroom.'}
];

export const JOURNEY_START = JOURNEY_CHAPTERS[0].start;
export function journeyChapter(time) {
    return JOURNEY_CHAPTERS.reduce((active,chapter,index)=>time>=chapter.start?index:active,0);
}
