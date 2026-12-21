// The words and links that change. Edit here; the page builds itself from this file.
window.SB = {

  // Profile links. Leave a url empty ('') until the profile is public: the button shows "Soon".
  follow: [
    {name: 'YouTube',   url: 'https://www.youtube.com/@steadybrave', icon: 'youtube'},
    {name: 'TikTok',    url: 'https://www.tiktok.com/@steadybrave', icon: 'tiktok'},
    {name: 'Instagram', url: 'https://www.instagram.com/steadybrave/', icon: 'instagram'},
    {name: 'Facebook',  url: 'https://www.facebook.com/SteadyBrave', icon: 'facebook'},
  ],

  // The lesson shelves. `art` names a file in assets/art/ (painted by Codex, see art/Art-List.md).
  shelves: [
    {art: 'shelf-feelings',      tint: 'teal',  name: 'Feelings',
     text: 'What to do with anger, worry and the “I’m fine” that isn’t.'},
    {art: 'shelf-conversations', tint: 'coral', name: 'People',
     text: 'Saying no, saying sorry, and the hard talk you keep rehearsing in the shower.'},
    {art: 'shelf-money',         tint: 'amber', name: 'Money',
     text: 'How paychecks, credit and interest actually work. No jargon, no shame.'},
    {art: 'shelf-home',          tint: 'teal',  name: 'Know-how',
     text: 'The grown-up stuff nobody demonstrated: leases, repairs, forms and phone calls.'},
    {art: 'shelf-body',          tint: 'coral', name: 'Body',
     text: 'Sleep, movement and attention, for the body you actually have.'},
    {art: 'shelf-meaning',       tint: 'amber', name: 'Meaning',
     text: 'Old ideas, made tiny: what the Stoics and others knew, in one modern moment.'},
  ],

  // Episodes shown in the phone. Only finished, approved lessons go here.
  // `watch` is the public video link; leave it '' until the episode is posted.
  episodes: [
    {id: 'SB001', title: 'No Is a Complete Sentence', shelf: 'People',
     line: ['A kind no', 'doesn’t need footnotes.'], cover: 'assets/img/SB001-cover.webp', watch: ''},
    {id: 'SB002', title: 'Name It to Tame It', shelf: 'Feelings',
     line: ['Name the storm.', 'It gets smaller.'], cover: 'assets/img/SB002-cover.webp?v=2', fallback: 'assets/img/SB002-cover.jpg', watch: ''},
  ],
}
