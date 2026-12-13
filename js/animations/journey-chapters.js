export const JOURNEY_CHAPTERS = [
    {start:-5, pose:-5, still:'retail', title:['Why is it','open-box?'], place:'Retailer delivery',
        caption:'See how this refrigerator got a dent during delivery and what we check before it reaches our showroom.',
        alt:'A delivery truck carries a boxed refrigerator past the windows of an appliance retailer.'},
    {start:2.8, pose:4.65, still:'impact', title:['A dent at','the dock.'], place:'Retailer unloading bay',
        caption:'During unloading, the right side of the carton catches a dock guard. The packaging buckles where it hits.',
        alt:'The corner of the boxed refrigerator meets the dock guard.'},
    {start:6.4, pose:8.65, still:'grading', title:['Opened and','graded.'], place:'Retailer stockroom',
        caption:'Under the carton is a dent in the steel side panel. The retailer records the condition and returns the refrigerator to stock as open-box.',
        alt:'The carton opens to reveal a dent on the side of the refrigerator.'},
    {start:10.3, pose:13.9, still:'loading', title:['Into the','trailer.'], place:'Freight pickup',
        caption:'A freight truck backs up to the dock. Its side curtain lifts and the pallet jack rolls the tagged refrigerator aboard.',
        alt:'The tagged refrigerator is loaded through the open side of the trailer.'},
    {start:16, pose:17.94, still:'freight', title:['Arriving in','Fayetteville.'], place:'3621 Sycamore Dairy Rd',
        caption:'Look for our blue and white sign next to Carlton Hubbard Photography, across from McDonald’s. The truck heads around back to our warehouse for testing.',
        alt:'An Appliances 4 Less truck passes the showroom and neighboring photography studio on Sycamore Dairy Road.'},
    {start:20.9, pose:28.8, still:'testing', title:['Every check','must pass.'], place:'Appliances 4 Less test bench',
        caption:'We check power, controls and cooling. The bench displays PASS only after all three function tests succeed.',
        alt:'The refrigerator sits beside the test bench with three completed checks.'},
    {start:29.8, pose:38.8, still:'showroom', title:['Ready for','your home.'], place:'Fayetteville showroom',
        caption:'Once it passes every function check, the refrigerator moves to our showroom. Call or text us for available models and today’s prices.',
        alt:'The inspected refrigerator is on the left of a long showroom aisle lined with refrigerators and laundry machines.'}
];

export const JOURNEY_START = JOURNEY_CHAPTERS[0].start;
export const PLAZA_START = 16.65, PLAZA_END = 20.46;
export function journeyChapter(time) {
    return JOURNEY_CHAPTERS.reduce((active,chapter,index)=>time>=chapter.start?index:active,0);
}
