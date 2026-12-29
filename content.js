/* Éclosion • Portfolio copy. Change the words between quotation marks.
   Items are ordered to match the objects in each gallery, from left to right. */
window.collection = {
  name: "Rasika Shinde",
  role: "The Engineer",
  intro: [
    "I love dancing when no one’s watching. One movement leads to another, and I’m free to follow it.",
    "I bring that same curiosity to software. I’m a final-year Computer Engineering student at Watumull Institute of Engineering and Technology, University of Mumbai. I build full-stack applications and train machine learning models. My latest project explores graphs."
  ],
  invitation: "Every room holds a part of me.",
  contact: [
    ["Email", "mailto:rasikashinde0610@gmail.com"],
    ["GitHub", "https://github.com/RaSiKa610"],
    ["LinkedIn", "https://www.linkedin.com/in/rasika-shinde-895440346"]
  ],
  study: [
    {label:"Curiosity", title:"The details I stay for", body:"I like museums for the silence, the people looking closely and the excitement of finding something someone has cared for over time.", note:"In this museum, every object has a reason to be here. The dancer is my freedom to learn, and the tree grows with what I learn."},
    {label:"Leadership",title:"Building with others",body:"I’ve led teams at three hackathons. I also served as Vice President of E-Cell WIET and as a technical member of CSI-WIET from June 2025 to May 2026.", note:"I was Deputy Secretary of the WIET Students Committee from June 2024 to May 2025."},
    {label:"Hackathons",title:"Against the clock",body:"At DevHack, I worked on a federated learning model and placed in the top 50. Hack with Mumbai 2.0 brought a top 15 finish.",note:"I also took part in REDACT 2025, Hack To Crack 2.0 and HackVerse 2025."},
    {label:"Community",title:"On campus",body:"I’m a FlutterFlow Student Ambassador for the May 2026 to May 2027 term. My interests range from web and mobile development to machine learning.",note:"I’d love to hear from you if you’re working on something in these areas."}
  ],
  library: [
    {label:"Interfaces",title:"Front-end development",body:"I use HTML, CSS, JavaScript, TypeScript and React to build interfaces for the web. I’ve also worked with JavaFX.",note:"One Vote brings this work to a small screen with a mobile-first guide to voting in India."},
    {label:"Systems",title:"Back-end engineering",body:"I work with Node.js, Express and REST APIs. My programming languages include Java, Python, C and JavaScript.",note:"The Karyakram Manager uses role-based access for three different levels of event coordination."},
    {label:"Data",title:"Databases & tools",body:"I work with MongoDB, MySQL and Firebase. I use Git and GitHub for version control, Postman for testing APIs, and Render and Vercel for deployment.",note:"My coursework includes database management, big data analytics, cloud computing and operating systems."},
    {label:"Learning",title:"Machine learning",body:"I train models in Python using Jupyter Notebook and Google Colab. My projects cover computer vision, explainable predictions and distributed learning.",note:"The Observatory holds two examples, one about crop disease and the other about learning across devices."}
  ],
  education:{label:"Education",title:"Computer Engineering",body:"Bachelor of Engineering, 2023–2027. Watumull Institute of Engineering and Technology, Ulhasnagar, University of Mumbai.",note:"My studies include data structures, algorithms, object-oriented programming, artificial intelligence and machine learning."},
  salon: [
    {label:"The mirror",title:"When no one’s watching",body:"I’ve never taken a dance class. When I perform, people often ask if I have. The steps come to me as I move.",note:"My favourite place to dance is somewhere nobody can see me. It’s where I feel graceful, peaceful and free."},
    {label:"The guitar",title:"A promise to myself",body:"I bought a guitar because I want to learn to play. I haven’t found the time yet, but it already has a place in this room.",note:"I wanted this museum to hold a little space for the things I still want to learn."}
  ],
  atelierClosing:{
    title:"It doesn’t end here…",
    body:"There are still questions I haven’t asked, and things I haven’t yet imagined."
  },
  atelier:[
    {label:"3D Viewer Pro", title:"3D Viewer Pro & Floor Plan Extractor",date:"January – May 2026",role:"Software developer",question:"What would it feel like to step inside a drawing?",body:"I built a full-stack application that turns two-dimensional floor plans into three-dimensional spaces. An interactive viewer also lets users inspect 3D assets.",note:"A computer vision pipeline reads the blueprint and extrudes its geometry into a 3D environment in real time.",figure:"From floor plan to volume",url:"https://github.com/RaSiKa610/3D-VIEWER"},
    {label:"Karyakram",title:"The Karyakram Manager",date:"May 2026",role:"Software developer",question:"How can an event team coordinate in real time?",body:"I built an event coordination platform with three levels of access so that each person can manage the parts of the schedule their role permits.",note:"Node.js and Express handle the coordination logic. MongoDB stores the data, and role-based access limits who can make changes.",figure:"Three levels of access",url:"https://github.com/RaSiKa610/The-Karyakram-Manager"},
    {label:"One Vote",title:"One Vote",date:"May 2026",role:"Software developer",question:"What does a first-time voter need to know?",body:"I built a mobile-first voter education platform for people in India. It explains the democratic process, registration and what to expect on polling day.",note:"I organised the content around the steps a voter takes, drawing on the Election Commission of India’s SVEEP voter education guidelines.",figure:"A voter’s journey",url:"https://github.com/RaSiKa610/One-Vote"}
  ],
  observatory:[
    {label:"Federated learning",title:"Asynchronous federated learning",date:"February – March 2026",body:"I built a prototype in which clients train locally and send updates to a shared model as they finish. Each client keeps its raw data.",note:"I simulated clients with different data distributions, then tested median and trimmed-mean aggregation to limit the influence of unreliable updates. I tracked how the model converged.",url:"https://github.com/RaSiKa610/DevHack"},
    {label:"AgriGuard",title:"AgriGuard",date:"November 2025 – January 2026",body:"I worked on a plant disease triage system that starts with a leaf photograph. An EfficientNet model identifies the crop, then classifies the disease.",note:"The Django interface shows a severity estimate and a Grad-CAM heatmap highlighting the regions that influenced the prediction.",url:"https://github.com/RaSiKa610/AgriGuard"}
  ],
  lab:{title:"Exploring graphs",status:"Work in progress",body:"I’m working on a project involving graphs. On this board, I’ve made a small experiment out of the museum itself.",note:"Choose two different rooms to see a shortest route between them. Each chalk line counts as one step."},
  rooms:[
    ["study","The Study","About me","Open a drawer"],
    ["atelier","The Atelier","Software engineering","Turn the pages"],
    ["library","The Library","Education & skills","Choose a bottle or a treasure on the spiral"],
    ["observatory","The Observatory","Machine learning","Choose a sphere"],
    ["salon","The Music Salon","Beyond code","Explore the mirror or the guitar"],
    ["lab","The Laboratory","Research & experiments","Trace a path"]
  ]
}
