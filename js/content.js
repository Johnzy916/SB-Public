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
    {art: 'shelf-feelings', tint: 'teal', name: 'Feelings',
     text: 'Name what you’re feeling and give yourself a pause before you hit Send.'},
    {art: 'shelf-conversations', tint: 'coral', name: 'Relationships',
     text: 'Set a boundary, say you’re sorry, or ask a friend if they want advice or just company.'},
    {art: 'shelf-meaning', tint: 'amber', name: 'Owning your part',
     text: 'Try a question from the Stoics when worry takes over. What’s actually up to me?'},
    {art: 'shelf-thinking', tint: 'teal', name: 'Critical thinking',
     text: 'Check a claim before you share it. Spot which decisions you can try out and undo.'},
    {art: 'shelf-home', tint: 'amber', name: 'Life skills',
     text: 'Read a lease, tackle a small repair, or pull dinner together when the day runs late.'},
    {art: 'shelf-body', tint: 'teal', name: 'Health & habits',
     text: 'Build routines for sleep and movement. Catch yourself before a weather check turns into an hour of scrolling.'},
    {art: 'shelf-worth', tint: 'coral', name: 'Self-worth',
     text: 'Notice what matters to you, practice gratitude and give yourself credit even on a hard day.'},
    {art: 'shelf-money', tint: 'amber', name: 'Money',
     text: 'Every so often, we’ll unpack a money question, like what to look for on your credit report.'},
  ],

  // Episodes shown in the phone. Only finished, approved lessons go here.
  // `watch` is the public video link; leave it '' until the episode is posted.
  episodes: [
    {id: 'SB001', title: 'No Is a Complete Sentence', shelf: 'Relationships',
     line: ['A kind no', 'doesn’t need footnotes.'], cover: 'assets/img/SB001-cover.webp', watch: ''},
    {id: 'SB002', title: 'Name It to Tame It', shelf: 'Feelings',
     line: ['Name the storm.', 'It gets smaller.'], cover: 'assets/img/SB002-cover.webp?v=2', fallback: 'assets/img/SB002-cover.jpg', watch: ''},
  ],
}
