// Edytuj tutaj. Zapisz ten plik i odśwież index.html. Bez przebudowy.
window.RoveLibrary = {
  whatsapp: '447943137470', // Numer docelowy w formacie międzynarodowym, bez znaku +.
  projects: [
    {id:'nexa', name:'NeXa', world:0, featured:true, cover:'nexa-rover-side-view', hologram:'neural', animation:'Listen',
      tags:'Python · Raspberry Pi · Robotics', description:'NeXa started as a voice assistant on my PC. I designed the rover’s case in OpenSCAD, prepared it in QIDI Studio and 3D printed it myself. I’m still working on it between MSc assignments.'},
    {id:'taskify', name:'Taskify', world:4, featured:true, cover:'taskify-cover', hologram:'tasky', animation:'Nod',
      tags:'React · TypeScript · Node.js · AI', description:'I wanted to fit study around work without rewriting my calendar every time a meeting moved. I built Taskify so I could talk it through with Tasky, my AI assistant, and check the plan before saving.'},
    {id:'warehouse-barcode-studio', name:'Warehouse Barcode Studio', world:1, featured:true, cover:'barcode-scan-and-queue', hologram:'barcode', animation:'Project',
      tags:'React · TypeScript', description:'Sometimes you need to print a hundred labels. Sometimes you just need to scan them one at a time. I built a browser tool that lets you do both.'},
    {id:'kernel', name:'KERNEL: Restore', world:7, featured:true, cover:'kernel-restore', hologram:'pix', animation:'Talk',
      tags:'TypeScript · Babylon.js', description:'Pix wakes up in a digital scrapyard with no memory of how he got there. Explore The Bin, solve puzzles and help him piece together what happened.'},
    {id:'koffeecraft', name:'KoffeeCraft', world:2, featured:true, cover:'customer-dashboard', hologram:'coffee', animation:'Smile',
      tags:'Kotlin · Android · Room', description:'Order a coffee and collect rewards, then switch to the other side of the counter to manage the menu and see incoming orders.'},
    {id:'beyond-earth', name:'BeyondEarth', world:3, cover:'beyond-earth-order-list', hologram:'orbit', animation:'LookAround',
      tags:'C# · ASP.NET · SQL Server', description:'Four of us built a booking site for trips into space at university. I worked on the part that lets the team check and update orders.'},
    {id:'color-clash', name:'Color Clash', world:5, cover:'color-clash-level', hologram:'candy', animation:'Wink',
      tags:'JavaScript · CSS', description:'Swap tiles and line up matching colours. A single move can set off a whole chain of matches.'},
    {id:'save-the-man', name:'Save The Man', world:6, cover:'save-the-man-home', hologram:'letters', animation:'Touch',
      tags:'Word game · Multiplayer', description:'Choose a category and guess the word one letter at a time. Play on your own or take turns with a friend.'}
  ],
  // Ikony SVG mają pole 100 × 100. Można też podać obraz z dysku w polu image.
  holograms: {
    neural:{color:'#7cf6fc',svg:'<path d="M20 31 48 13 78 29 85 60 58 84 26 75 13 53Z M20 31 50 48 48 13 M78 29 50 48 85 60 M58 84 50 48 26 75 M13 53 50 48"/><g class="pulse" fill="currentColor">'+[[20,31],[48,13],[78,29],[85,60],[58,84],[26,75],[13,53],[50,48]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>').join('')+'</g>'},
    coffee:{color:'#ffcf8c',svg:'<path d="M18 40Q19 74 45 74T72 40M72 43Q95 38 84 54Q79 61 68 60 M13 73Q46 92 79 73"/><ellipse cx="45" cy="40" rx="27" ry="6"/><path class="steam" d="M33 30C39 23 26 23 34 15M45 27C51 20 38 20 46 11M57 30C63 23 50 23 58 15"/>'},
    barcode:{color:'#91fcd3',svg:'<path d="M12 30V18H26 M74 18H88V30 M12 70V82H26 M74 82H88V70"/><path stroke-width="4" d="M22 31V68M35 31V68M41 31V68M55 31V68M72 31V68M78 31V68"/><path d="M29 31V64 M48 31V64 M62 31V64 M66 31V64"/><path class="scan" stroke="white" d="M12 35H88"/>'},
    orbit:{color:'#bde4ff',svg:'<circle cx="50" cy="50" r="26"/><g transform="rotate(-27 50 50)"><ellipse cx="50" cy="50" rx="45" ry="11"/><ellipse cx="50" cy="50" rx="45" ry="18" stroke-width="1"/><circle class="pulse" cx="87" cy="39" r="4" fill="currentColor"/></g><path d="M37 38Q42 32 50 32"/>'},
    tasky:{color:'#a8eeff',image:'assets/tasky.webp'},
    tasks:{color:'#8dffd1',svg:'<rect x="21" y="18" width="58" height="68" rx="8"/><rect x="38" y="12" width="24" height="13" rx="4" fill="#164a55"/><path d="M51 38H68M51 54H68M51 70H68"/><path class="pulse" d="M30 37l5 5 8-10M30 53l5 5 8-10M30 69l5 5 8-10"/>'},
    candy:{color:'#ffbbdd',svg:'<g class="turn"><circle cx="50" cy="50" r="24"/><path d="M29 38 12 26 6 34 11 46 5 58 13 69 28 61 M71 38 88 26 94 34 89 46 95 58 87 69 72 61 M33 67Q39 35 61 29M44 73Q53 44 70 37 M27 51Q37 32 46 27 M56 73Q63 57 74 51"/></g>'},
    letters:{color:'#fae3a1',svg:'<rect x="8" y="32" width="25" height="34" rx="4"/><rect x="38" y="32" width="25" height="34" rx="4"/><rect x="68" y="32" width="25" height="34" rx="4"/><path d="M14 56 20 40 27 56 M17 50H24 M44 56H56"/><path class="pulse" d="M75 44Q80 36 85 43T80 52 M80 57V58"/>'},
    pix:{color:'#77ebff',svg:'<g class="pulse"><rect x="29" y="19" width="43" height="34" rx="10"/><rect x="36" y="27" width="30" height="20" rx="6"/><path stroke-width="4" d="M45 33V40M57 33V40"/><path d="M50 19V11 M43 12H57 M38 53V72H63V53M44 72 39 84H27V80L36 66 M56 72 61 84H73V80L64 66 M37 58Q26 58 27 68 M66 57 78 50 78 43 M37 68Q20 77 16 52 M11 52H21V45H11Z M13 45V39 M19 45V39"/></g>'},
    code:{color:'#9ef7db',svg:'<path d="M33 30 10 50 33 70M67 30 90 50 67 70 M58 20 42 80"/>'},
    book:{color:'#ffe19d',svg:'<path d="M50 31Q33 19 14 23V71Q33 67 50 79Q67 67 86 71V23Q67 19 50 31V79 M24 36 39 39 M24 46 39 49 M24 56 39 59 M76 36 61 39 M76 46 61 49"/>'},
    whatsapp:{color:'#56ff9a',svg:'<g stroke-linejoin="round" stroke-linecap="round" stroke-width="3"><path d="M17 83l5-18a36 36 0 1 1 14 14z"/><path d="M37 30q-8 3-6 12t13 19q14 11 23 4 6-6 1-9l-10-5q-2-1-4 2l-3 4q-11-5-14-13l4-4q2-2 0-5z" fill="currentColor" fill-opacity=".22" stroke-width="2.4"/></g>'},
    letter:{color:'#85ffd5',svg:'<rect x="12" y="24" width="76" height="54" rx="7"/><path d="M14 29 50 57 86 29 M14 74 40 51 M86 74 60 51"/>'}
  },
  // u biegnie od 0 do 1. Wartości są przesunięciami względem spoczynku, kąty w radianach.
  moves: {
    Nod:{seconds:1.4,pose:u=>({pitch:.21*Math.sin(u*2*Math.PI)**2,smile:.23*Math.sin(u*Math.PI)})},
    Curious:{seconds:2.4,pose:u=>({roll:-.22*Math.sin(Math.PI*u),yaw:.2*Math.sin(2*Math.PI*u),eyes:-.21*Math.sin(Math.PI*u)})}
  }
};
