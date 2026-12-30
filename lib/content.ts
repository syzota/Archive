export type Documentation = { label: string; url: string };
export type Project = {
  id: string; name: string; category: "Web"|"Mobile"|"AI & Data"|"GIS"|"Research";
  status: string; time: string; description: string; contribution: string;
  stack: string[]; color: string; ink: string; art: string; featured?: boolean; image?: string; documentation?: Documentation[]; publicationUrls?: string[]; links?: { label: string; url: string }[]; publicationIds?: number[];
};
export const projects: Project[] = [
 {id:"riversy",name:"IKN–Riversy",category:"GIS",status:"Best Innovation · Competition winner",time:"2026",description:"A geospatial decision-support prototype integrating spatial data to identify potential flood-vulnerability factors and support mitigation assessment.",contribution:"Project lead and developer; geospatial platform for competition.",stack:["GIS","QGIS","Web development"],color:"#ffd32a",ink:"#1d4e9e",art:"rivers",featured:true,links:[{"label":"GitHub","url":"https://github.com/syzota/riversy-ikn"},{"label":"Live demo","url":"https://syzota.github.io/riversy-ikn/"},{"label":"Award announcement","url":"https://ft.unmul.ac.id/read-post/torehkan-prestasi-di-poster-competition-nufrep-2026-mahasiswa-ft-unmul-raih-juara-2-dan-best-innovation-4s"}]},
 {id:"bisa",name:"BISA",category:"AI & Data",status:"Research & development",time:"2026",description:"Waste-material identification experiments using computer vision, including models for plastic, metal and other recyclable categories.",contribution:"Development and research contributions; model comparison and evaluation.",stack:["YOLOv8","MobileNetV2","Vision Transformer"],color:"#c5e4ce",ink:"#123f32",art:"scan",featured:true,links:[{"label":"Research reproducibility","url":"https://github.com/syzota/BISA-Research-Reproducibility"},{"label":"Mobile benchmark","url":"https://github.com/syzota/bank-sampah-scanning-research"},{"label":"Bank Sampah v1","url":"https://github.com/syzota/bank-sampah-v1"},{"label":"Bank Sampah v2","url":"https://github.com/syzota/bank-sampah-v2"},{"label":"BISA Web","url":"https://github.com/syzota/bisa-web"}],publicationIds:[0,1]},
 {id:"museum",name:"Museum Kota Samarinda",category:"Web",status:"Ongoing · Pre-release",time:"Feb 2026 – present",description:"Official information website for the Samarinda City Museum.",contribution:"Project lead and developer; institutional website.",stack:["Web development"],color:"#f2b0a0",ink:"#571d18",art:"museum",featured:true,links:[{"label":"GitHub","url":"https://github.com/syzota/museum-smr"},{"label":"Deployment (unverified availability)","url":"http://museum-smr.ct.ws/"}]},
 {id:"ecosekolah",name:"EcoSekolah",category:"Web",status:"Ongoing",time:"2026",description:"Environmental education and management experience for SMK Katolik, including plant QR information, waste records, air-quality information and a scanning prototype.",contribution:"Project lead and developer; community-service initiative and school website maintenance.",stack:["Web development","Data integration","AI prototype"],color:"#d7e4a0",ink:"#234834",art:"eco",featured:true},
 {id:"etam",name:"Rumah Kanker Singgah Etam",category:"Web",status:"Ongoing",time:"2026",description:"A public information website for a Samarinda cancer support residence, with an authenticated operational administration system under development.",contribution:"Project lead and developer.",stack:["Full-stack web","Authentication"],color:"#cfc1ec",ink:"#3c275a",art:"heart",featured:true},
 {id:"pebble",name:"Peble",category:"AI & Data",status:"Completed",time:"May 2026",description:"A public-facing interface for a collection of over 13,000 Indonesian hoax news records, covering 2016 through early 2026.",contribution:"Web interface development and data presentation.",stack:["Data visualization","Web development"],color:"#b9d9ed",ink:"#12345f",art:"news",featured:true,links:[{"label":"GitHub","url":"https://github.com/syzota/peble"},{"label":"Deployment (currently unavailable)","url":"https://peble-production.up.railway.app"}]},
 {id:"reels",name:"Beyond the Reels",category:"Web",status:"Competition project",time:"2026",description:"An interactive web self-reflection experience about how social media scoring and comparison shape personal standards.",contribution:"Creative web experience development and competition poster.",stack:["Interactive web","UI/UX"],color:"#f9b4d2",ink:"#952445",art:"reels",featured:true,links:[{"label":"GitHub","url":"https://github.com/syzota/beyond-the-reels"},{"label":"Live demo","url":"https://syzota.github.io/beyond-the-reels/"}]},
 {id:"poskamling",name:"Pos Kamling",category:"Mobile",status:"Ongoing",time:"Feb 2026 – present",description:"Neighborhood-unit (RT) management Android application in Tenggarong.",contribution:"Mobile application development.",stack:["Android","Mobile development"],color:"#ffd32a",ink:"#111111",art:"phone",links:[{"label":"GitHub","url":"https://github.com/syzota/pos-kamling"}]},
 {id:"telkom",name:"Aplikasi Manajemen Surat",category:"Web",status:"Ongoing",time:"Jun 2026 – present",description:"Letter generator and document management application supporting the daily operations of the Government Segment at PT Telkom Indonesia Witel Kaltimtara, including administrative, disposition and contract documents.",contribution:"Web developer intern for the Government Segment. Internal source code is confidential and is not publicly shared.",stack:["Laravel","Inertia.js","React"],color:"#ed1d24",ink:"#f5f3eb",art:"docs",links:[{label:"Application portal (authorized access only)",url:"https://ams.digitalpusat.com/login"}]},
 {id:"posyandu",name:"Sistem Manajemen Posyandu",category:"Web",status:"Completed",time:"Apr – Sep 2026",description:"Administration archiving, health-data management and automated reports for Loa Duri Ulu.",contribution:"Frontend and backend developer, plus QA; not the project leader.",stack:["Full-stack web","Data management","QA"],color:"#d6eacf",ink:"#143d31",art:"heart"},
 {id:"empowerly",name:"Empowerly",category:"Web",status:"Academic project",time:"Semester 3",description:"A social platform concept for women to share experiences and learn about rights, equality and employment.",contribution:"Academic application development.",stack:["Java","MySQL"],color:"#f8c6df",ink:"#8d1e49",art:"heart",links:[{"label":"GitHub","url":"https://github.com/syzota/Empowerly"}]},
 {id:"umg",name:"Record Label Manager",category:"Mobile",status:"Academic project",time:"",description:"A simple mobile record-label management application concept inspired by the music industry.",contribution:"Academic Android application development.",stack:["Flutter","Dart"],color:"#9ecbed",ink:"#12366b",art:"disc",links:[{"label":"Mobile project","url":"https://github.com/syzota/umg-mobile"},{"label":"Mobile project v2","url":"https://github.com/syzota/umg-mobile2"}]},
 {id:"aptitude",name:"Aptitude",category:"Web",status:"Deployed · Self project",time:"",description:"An interest and aptitude assessment web application.",contribution:"Application development.",stack:["Web development"],color:"#ffd32a",ink:"#111111",art:"scan",links:[{"label":"GitHub","url":"https://github.com/syzota/aptitude"},{"label":"Live demo","url":"https://syzota.github.io/aptitude/"}]},
 {id:"daporete",name:"UMKM Website",category:"Web",status:"Project",time:"",description:"A digital project for a small-business (UMKM) use case.",contribution:"Web development.",stack:["Web development"],color:"#f7bc89",ink:"#833d19",art:"museum",links:[{"label":"GitHub","url":"https://github.com/syzota/dapoer-rete"},{"label":"Deployment (currently unavailable)","url":"https://dapoer-rete.xo.je"}]},
 {id:"hardcalm",name:"Heartcalm",category:"Web",status:"Certification · Dummy",time:"",description:"A dummy skincare marketing site created for the BNSP competency assessment.",contribution:"Web developer; demonstration project, not a commercial client.",stack:["Web development"],color:"#e7d7c7",ink:"#5c3d32",art:"reels",links:[{"label":"GitHub","url":"https://github.com/syzota/heartcalm"},{"label":"Live demo","url":"https://syzota.github.io/heartcalm/"}]},
 {id:"avdi",name:"Data Visualization and Analysis",category:"AI & Data",status:"Academic · Self project",time:"",description:"A self-directed data-analysis assignment.",contribution:"Individual data-analysis work.",stack:["Data analysis"],color:"#b9d9ed",ink:"#153658",art:"news",links:[{"label":"GitHub","url":"https://github.com/syzota/AVD1"}]},
 {id:"yagni",name:"AI's YAGNI Research",category:"Research",status:"Research",time:"Sep 2026",description:"Research exploring the You Aren't Gonna Need It principle in AI token use in the context of green-energy goals.",contribution:"Research writing.",stack:["AI","Research"],color:"#c6e2ad",ink:"#28472c",art:"scan"},
 {id:"kipk",name:"KIP-K Clustering",category:"Research",status:"Presented · SEMNASRETRO",time:"Sep 2026",description:"Clustering analysis of the Aspirasi Kaltim KIP-Kuliah scholarship data.",contribution:"Research presenter at SEMNASRETRO.",stack:["Clustering","Data analysis"],color:"#aec9e5",ink:"#153b63",art:"news"}
];
export const publications = [
 {venue:"METIK",title:"Evaluating and Adapting Heterogeneous Pretrained Classification Pipelines for Local Waste Bank Images",url:"https://journal.universitasmulia.ac.id/index.php/metik/article/view/1784"},
 {venue:"METIK",title:"Performance Comparison of YOLOv8 and MobileNetV2 on Mobile Devices for a Waste Bank Information Application",url:"https://journal.universitasmulia.ac.id/index.php/metik/article/view/1785"},
 {venue:"KRETISI",title:"Analisis Klasterisasi Penerima KIP-Kuliah Aspirasi Kaltim Menggunakan Algoritma K-Means",url:"https://e-journals2.unmul.ac.id/index.php/kretisi/article/view/6459"},
 {venue:"KRETISI",title:"Penerapan Prinsip YAGNI pada Artificial Intelligence untuk Mendukung Efisiensi Energi dan Inovasi Hijau",url:"https://e-journals2.unmul.ac.id/index.php/kretisi/article/view/6458"},
 {venue:"JSI",title:"Analisis Kesenjangan Efektivitas Layanan Pengaduan Akademik Berbasis Ticketing dan Anonimitas: Studi Implementasi Sistem E-Lapor",url:"https://jsi.stikom-bali.ac.id/index.php/jsi/article/view/815"}
];
export const experience = [
 {title:"Web Developer Intern",org:"PT Telkom Indonesia Witel Kaltimtara · Government Segment",desc:"Developed a letter generator and operational document-management application using Laravel, Inertia.js and React."},
 {title:"Laboratory Assistant · Database Systems",org:"Information Systems",desc:"Teaching and practical assistance for database systems."},
 {title:"Laboratory Assistant · Database Concepts",org:"Information Systems",desc:"Teaching and practical assistance for database concepts."}
];
export const organizations = [
 ["Head of Advocacy & Welfare","INFORSA"],["Advocacy & Welfare Staff","INFORSA"],["Human Resources Development","Odah Muda · Kukar"],["Advocacy & Student Welfare Staff","Faculty of Engineering Student Executive Board"],["Research & Studies Staff","Mulawarman University Student Executive Board"]
];
export const skillGroups = [
 {name:"Frontend",items:["HTML","CSS","JavaScript","TypeScript","React","Next.js","Tailwind CSS","WebGL","GLSL","Three.js","GSAP","ScrollTrigger","Anime.js"]},
 {name:"Backend",items:["Python","PHP","Laravel","Node.js","Express","REST API","Auth / JWT","FastAPI"]},
 {name:"Mobile",items:["Flutter","Dart","React Native"]},
 {name:"Database",items:["MySQL","PostgreSQL","MongoDB","Supabase"]},
 {name:"Data & research",items:["Data analysis","Computer vision","GIS","Clustering","QA"]},
 {name:"Tools & deployment",items:["Git","GitHub","Docker","Postman"]}
];
export type Credential = { name:string; issuer:string; type:string; url?:string; image?:string; documentation?:Documentation[] };
// Add further certificates here; the first four are highlights.
export const credentials: Credential[] = [
 {name:"Junior Web Developer",issuer:"BNSP · Competency Assessment",type:"Certification"},
 {name:"Full-Stack Web Development",issuer:"Information Systems Bootcamp",type:"Completion certificate"},
 {name:"Huawei Learning",issuer:"Huawei · Module completion",type:"Learning credentials"},
 {name:"Best Innovation",issuer:"NUFReP Poster Competition",type:"Award · IKN-Riversy",url:"https://ft.unmul.ac.id/read-post/torehkan-prestasi-di-poster-competition-nufrep-2026-mahasiswa-ft-unmul-raih-juara-2-dan-best-innovation-4s"}
];
export const albums = [
 {name:"About Me",sub:"Experience & values",id:"origin",color:"#ed1d24",secondary:"#ffd32a",symbol:"✦"},
 {name:"The Projects",sub:"Work & experiments",id:"projects",color:"#ffd32a",secondary:"#111111",symbol:"ϟ"},
 {name:"Research Files",sub:"Papers & speaking",id:"research",color:"#1d4e9e",secondary:"#f5f3eb",symbol:"✷"},
 {name:"Tech Stack",sub:"Tools & techniques",id:"skills",color:"#f5f3eb",secondary:"#ed1d24",symbol:"</>"},
 {name:"Certifications",sub:"Credentials & awards",id:"awards",color:"#ffd32a",secondary:"#1d4e9e",symbol:"★"},
 {name:"Interests",sub:"Music & culture",id:"off-record",color:"#f5b8d0",secondary:"#ed1d24",symbol:"♫"}
];

export const profile = { name:"Putri Syafana Afrillia", semester:"Semester 5", university:"Mulawarman University" };
export const presentation: { event:string; title:string; date:string; image?:string } = { event:"SEMNASRETRO", title:publications[2].title, date:"September 2026" };
export const interests = ["Pop rock","5 Seconds of Summer (5SOS)","The original six Avengers","Peter Parker","Anime","Japanese aesthetics"];
