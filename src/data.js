export const categories = [
 {id:"food",name:"مطاعم ومأكولات",en:"Food & Restaurants",icon:"Utensils",color:"peach"},
 {id:"markets",name:"مواد غذائية وأسواق",en:"Groceries & Markets",icon:"ShoppingBasket",color:"green"},
 {id:"fashion",name:"ألبسة وأحذية",en:"Clothing & Shoes",icon:"Shirt",color:"violet"},
 {id:"beauty",name:"حلاقة وتجميل",en:"Beauty & Barbers",icon:"Scissors",color:"pink"},
 {id:"health",name:"صيدليات وصحة",en:"Pharmacies & Health",icon:"HeartPulse",color:"red"},
 {id:"tech",name:"موبايلات وإلكترونيات",en:"Phones & Electronics",icon:"Smartphone",color:"blue"},
 {id:"home",name:"منزل وأدوات",en:"Home & Hardware",icon:"Sofa",color:"amber"},
 {id:"auto",name:"سيارات وصيانة",en:"Cars & Repair",icon:"Car",color:"slate"},
 {id:"services",name:"خدمات ومهن",en:"Services & Trades",icon:"Wrench",color:"cyan"},
 {id:"education",name:"تعليم ومكتبات",en:"Education & Books",icon:"GraduationCap",color:"indigo"},
 {id:"other",name:"خدمات أخرى",en:"Other Services",icon:"Store",color:"gray"}
];

export const initialShops = [];

export const translations = {
 ar:{
  brand:"وين",
  tagline:"كل الأماكن والخدمات... بمكان واحد",
  navHome:"الرئيسية",navExplore:"استكشف المحلات",navMap:"الخريطة",navAbout:"عن الدليل",
  heroEyebrow:"دليلك المحلي الموثوق",heroTitle:"كل ما تحتاجه في",heroAccent:"مكان واحد",
  heroText:"اكتشف المحلات والخدمات القريبة منك، وتعرّف على أوقات الدوام وطرق التواصل والموقع بسهولة.",
  searchPlaceholder:"ابحث عن محل، خدمة أو تصنيف...",searchButton:"ابحث الآن",
  categoriesTitle:"تصفّح حسب الخدمة",categoriesSub:"اختر التصنيف لتصل إلى ما تبحث عنه بسرعة",
  featuredTitle:"اكتشف المحلات",featuredSub:"أماكن وخدمات قريبة منك في دليل واحد",
  all:"كل التصنيفات",emptyTitle:"لسه ما أضفنا محلات",emptyText:"نعمل على جمع بيانات المحلات والتحقق منها. يمكنك المساعدة بإضافة محل تعرفه.",
  addShop:"أضف محلاً للدليل",mapTitle:"المحلات على الخريطة",mapSub:"تظهر هنا المحلات التي تم إدخال إحداثياتها بدقة.",
  mapEmpty:"لا توجد مواقع محلات مؤكدة على الخريطة حتى الآن.",aboutTitle:"دليل محلي يبدأ من أهل المنطقة",
  aboutText:"هدفنا جمع المحلات والخدمات ضمن دليل منظم وسهل الاستخدام. نراجع المعلومات قبل نشرها ونحدّثها بمساعدة أصحاب المحلات والزوار.",
  footerNote:"دليلك لاكتشاف الأماكن والخدمات.",searchResults:"نتائج البحث",noResults:"ما لقينا نتائج مطابقة. جرّب كلمة ثانية.",
  phone:"رقم التواصل",hours:"أوقات الدوام",address:"العنوان",description:"عن المحل",close:"إغلاق",details:"التفاصيل",
  call:"اتصال",directions:"الاتجاهات",notAvailable:"غير متوفر حالياً",submitShop:"إرسال بيانات المحل",
  formTitle:"اقترح إضافة محل",formHint:"أرسل المعلومات المتوفرة، وسيتم مراجعتها قبل ظهورها في الدليل.",
  shopName:"اسم المحل",category:"التصنيف",chooseCategory:"اختر التصنيف",shopPhone:"رقم الهاتف",shopAddress:"العنوان بالتفصيل",
  shopHours:"أوقات الدوام",shopDescription:"وصف مختصر",mapLat:"خط العرض (اختياري)",mapLng:"خط الطول (اختياري)",
  send:"إرسال للمراجعة",cancel:"إلغاء",required:"يرجى تعبئة اسم المحل والتصنيف والعنوان.",sent:"تم استلام الاقتراح للمراجعة.",localMode:"وضع تجريبي: البيانات محفوظة على هذا الجهاز فقط.",
  loading:"جارٍ التحميل...",language:"English",verified:"معلومات قيد التحقق",allArea:"كل المناطق"
 },
 en:{
  brand:"WAYN",tagline:"All places and services in one place",
  navHome:"Home",navExplore:"Explore",navMap:"Map",navAbout:"About",
  heroEyebrow:"Your local directory",heroTitle:"Everything you need in",heroAccent:"One place",
  heroText:"Discover nearby shops and services, check opening hours, contact details and locations with ease.",
  searchPlaceholder:"Search shops, services or categories...",searchButton:"Search",
  categoriesTitle:"Browse by category",categoriesSub:"Choose a category to find what you need",
  featuredTitle:"Explore local businesses",featuredSub:"Discover nearby places and services in one directory",
  all:"All categories",emptyTitle:"No shops listed yet",emptyText:"We are collecting and verifying local business information. Help us by suggesting a shop you know.",
  addShop:"Suggest a shop",mapTitle:"Businesses on the map",mapSub:"Only businesses with confirmed coordinates appear here.",
  mapEmpty:"No verified shop locations have been added to the map yet.",aboutTitle:"A local guide built for the community",
  aboutText:"Our goal is to bring shops and services into one organized, easy-to-use directory. Information is reviewed before publishing and updated with help from owners and visitors.",
  footerNote:"Your guide to discovering places and services.",searchResults:"Search results",noResults:"No matching results. Try another search.",
  phone:"Contact number",hours:"Opening hours",address:"Address",description:"About",close:"Close",details:"Details",
  call:"Call",directions:"Directions",notAvailable:"Not available",submitShop:"Submit business",
  formTitle:"Suggest a business",formHint:"Send the details you know. They will be reviewed before being published.",
  shopName:"Business name",category:"Category",chooseCategory:"Choose a category",shopPhone:"Phone number",shopAddress:"Full address",
  shopHours:"Opening hours",shopDescription:"Short description",mapLat:"Latitude (optional)",mapLng:"Longitude (optional)",
  send:"Submit for review",cancel:"Cancel",required:"Please enter the business name, category and address.",sent:"Your suggestion has been received for review.",localMode:"Demo mode: data is stored on this device only.",
  loading:"Loading...",language:"العربية",verified:"Information pending verification",allArea:"All areas"
 }
};