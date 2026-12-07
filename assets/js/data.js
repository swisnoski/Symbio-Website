/* Example catalog data for the Symbio prototype site.
   Product photos: Creative Commons / public-domain images; full credits in credits.html. */

const PEOPLE = {
  river:   { name: 'River',   role: 'Disability hacker', img: 'assets/img/river.png' },
  dana:    { name: 'Dana K.', role: 'Disability hacker', img: 'assets/img/p-dana.jpg' },
  marcus:  { name: 'Marcus T.', role: 'Disability hacker', img: 'assets/img/p-marcus.jpg' },
  priya:   { name: 'Priya S.', role: 'Occupational therapist', img: 'assets/img/p-priya.jpg' },
  trevor:  { name: 'Trevor',  role: 'Student maker, Olin', img: 'assets/img/trevor.png' },
  leo:     { name: 'Leo M.',  role: 'Student maker', img: 'assets/img/p-leo.jpg' }
};

const DESIGNS = [
  { id: 'hair-tie-ring', title: 'One-handed hair-tie ring', cat: 'Personal care', desc: 'A finger ring with a flared lip that holds a hair tie open so you can make a ponytail with one hand.', img: 'assets/img/ring-v2-yellow.png', tint: '--t-review', by: 'river', builds: 34, reviewed: true, featured: true, cost: 'Free in pilot', tags: 'hair ponytail stroke one hand ring elastic' },
  { id: 'jar-opener', title: 'Wide-grip jar opener', cat: 'Kitchen', desc: 'A long lever arm clamps over the lid, so you turn it with your whole arm instead of pinch strength.', photo: 'assets/img/designs/jar-opener.jpg', tint: '--t-maker', by: 'dana', builds: 58, reviewed: true, featured: true, cost: '$8–12', tags: 'jar lid arthritis grip twist kitchen' },
  { id: 'key-turner', title: 'Paddle key turner', cat: 'Home', desc: 'A wide paddle that clips over a house key so you can turn locks with your palm instead of your fingertips.', photo: 'assets/img/designs/key-turner.jpg', tint: '--t-hacker', by: 'marcus', builds: 41, reviewed: true, featured: true, cost: '$4–6', tags: 'key lock door turn pinch tremor' },
  { id: 'pen-grip', title: 'Ridged pen grip', cat: 'Writing & tech', desc: 'A soft, ridged sleeve that slides over most pens and pencils, so you can write without a tight pinch.', photo: 'assets/img/designs/pen-grip.jpg', tint: '--t-symbio', by: 'priya', builds: 27, reviewed: true, featured: false, cost: '$5–7', tags: 'pen write sign tremor parkinsons grip' },
  { id: 'button-hook', title: 'One-hand button hook', cat: 'Dressing', desc: 'A wire hook on a loop handle reaches through the buttonhole and pulls the button through with one hand.', photo: 'assets/img/designs/button-hook.jpg', tint: '--t-user', by: 'dana', builds: 22, reviewed: true, featured: false, cost: '$6–9', tags: 'button shirt dressing one hand' },
  { id: 'card-holder', title: 'Playing card holder', cat: 'Hobbies', desc: 'A weighted stand with slots that holds your cards upright, so you can play bridge, rummy, or poker hands-free.', photo: 'assets/img/designs/card-holder.jpg', tint: '--t-review', by: 'marcus', builds: 19, reviewed: false, featured: true, cost: '$5–8', tags: 'cards game hobby bridge hold' },
  { id: 'utensil-cuff', title: 'Adjustable utensil cuff', cat: 'Kitchen', desc: 'A soft strap around the palm with a pocket that holds a fork or spoon, for people without a full grip.', photo: 'assets/img/designs/utensil-cuff.jpg', tint: '--t-hacker', by: 'priya', builds: 46, reviewed: true, featured: true, cost: '$6–10', tags: 'eat fork spoon dining restaurant limb difference cuff' },
  { id: 'lever-extender', title: 'Doorknob-to-lever converter', cat: 'Home', desc: 'Fits over a round doorknob and turns it into a lever, so doors open with a forearm or elbow push.', photo: 'assets/img/designs/lever-extender.jpg', tint: '--t-maker', by: 'river', builds: 31, reviewed: true, featured: true, cost: '$10–14', tags: 'door handle knob lever open elbow push' },
  { id: 'phone-stand', title: 'Hands-free phone stand', cat: 'Writing & tech', desc: 'A laser-cut stand holds your phone upright at an easy angle, so you can tap, call and video-chat without gripping it.', photo: 'assets/img/designs/phone-stand.jpg', tint: '--t-review', by: 'leo', builds: 15, reviewed: false, featured: false, cost: '$9–12', tags: 'phone tablet stylus tap screen' },
  { id: 'zipper-pull', title: 'Big-loop zipper pull', cat: 'Dressing', desc: 'A large ring that clips onto any zipper tab, so you can zip up with a hook of one finger.', photo: 'assets/img/designs/zipper-pull.jpg', tint: '--t-symbio', by: 'dana', builds: 52, reviewed: true, featured: false, cost: '$2–4', tags: 'zip jacket zipper coat dressing' },
  { id: 'cutting-board', title: 'One-hand rocker knife', cat: 'Kitchen', desc: 'A curved blade with a handle on top. Rock it back and forth to chop food one-handed, with no sawing.', photo: 'assets/img/designs/cutting-board.jpg', tint: '--t-review', by: 'marcus', builds: 24, reviewed: true, featured: false, cost: '$18–25', tags: 'cut chop knife rocker food one hand stroke' },
  { id: 'pill-opener', title: 'Multi-size cap opener', cat: 'Personal care', desc: 'A long, ridged handle with stepped rings that grip pill-bottle and jar caps, giving you leverage without a tight pinch.', photo: 'assets/img/designs/pill-opener.jpg', tint: '--t-maker', by: 'leo', builds: 18, reviewed: true, featured: false, cost: '$4–6', tags: 'pill medicine bottle cap jar open arthritis' },
  { id: 'aac-guide', title: 'Tactile AAC touch guide', cat: 'Writing & tech', desc: 'A sturdy picture-button board with raised edges between buttons, so each one can be found and pressed by touch.', photo: 'assets/img/designs/aac-guide.jpg', tint: '--t-hacker', by: 'priya', builds: 12, reviewed: true, featured: false, cost: 'Custom', tags: 'aac communication tablet tactile blind deafblind grid' },
  { id: 'claw-clip', title: 'Long-handled reacher', cat: 'Home', desc: 'A lightweight grabber with a trigger handle for reaching high shelves or the floor without bending or a tight grip.', photo: 'assets/img/designs/claw-clip.jpg', tint: '--t-symbio', by: 'river', builds: 21, reviewed: false, featured: false, cost: '$5–7', tags: 'reach grab shelf floor pick up reacher grabber' }
];

const ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>'
};
