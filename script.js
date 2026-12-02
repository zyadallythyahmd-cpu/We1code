// =================================
// We1Code Educational Platform
// Mux Video Integration
// =================================

const SECRET_PASS = "we1code2026";

const MUX_TEST_PLAYBACK_ID =
  "R00K7YtwgvkbVBA2d019OHL1bhJlzYZBrdaz5YMypAnx4";

// الكورسات الأساسية
const initialCourses = [
  {
    id: 1,
    title: "كورس التقييمات الوزارية",
    badge: "مجاناً",
    isFree: true,
    desc: "شرح وحل التقييمات الأسبوعية لمادة البرمجة والذكاء الاصطناعي.",
    video: MUX_TEST_PLAYBACK_ID,
    pdf: ""
  },
  {
    id: 2,
    title: "ورشة ربع المنهج (خوارزميات)",
    badge: "مجاناً",
    isFree: true,
    desc: "مراجعة شاملة على الخوارزميات والمخططات الانسيابية تانية بكالوريا.",
    video: "",
    pdf: ""
  },
  {
    id: 3,
    title: "الباقة التأسيسية | الذكاء الاصطناعي",
    badge: "مجاناً",
    isFree: true,
    desc: "مقدمة في الذكاء الاصطناعي وتعلم الآلة مع ملزمة الشرح كاملة.",
    video: "",
    pdf: ""
  }
];

// قراءة البيانات المحفوظة
function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

let coursesData = readJSON("we1code_data", initialCourses);

let enrolledIds = readJSON(
  "we1code_enrolled",
  []
);

// إضافة فيديو Mux للكورس الأول عند أول تشغيل
coursesData = coursesData.map(course => {
  if (
    course.id === 1 &&
    (
      !course.video ||
      course.video === "https://youtube.com"
    )
  ) {
    return {
      ...course,
      video: MUX_TEST_PLAYBACK_ID
    };
  }

  return course;
});

localStorage.setItem(
  "we1code_data",
  JSON.stringify(coursesData)
);

// حماية النصوص المعروضة
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// تحويل Playback ID إلى رابط تشغيل
function normalizeVideoUrl(value = "") {

  const input = value.trim();

  if (!input) return "";

  // Playback ID من Mux
  if (/^[A-Za-z0-9_-]{20,}$/.test(input)) {
    return "https://player.mux.com/" +
      encodeURIComponent(input);
  }

  // رابط Mux
  if (
    /^https:\/\/player\.mux\.com\/[A-Za-z0-9_-]+/.test(input)
  ) {
    return input;
  }

  // روابط يوتيوب
  try {
    const url = new URL(input);

    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.slice(1);

      return id
        ? "https://www.youtube-nocookie.com/embed/" +
          encodeURIComponent(id)
        : "";
    }

    if (url.hostname.includes("youtube.com")) {

      const id = url.searchParams.get("v");

      if (id) {
        return "https://www.youtube-nocookie.com/embed/" +
          encodeURIComponent(id);
      }

      if (url.pathname.startsWith("/embed/")) {
        return input;
      }

      if (url.pathname.startsWith("/shorts/")) {
        const shortId = url.pathname.split("/")[2];

        return shortId
          ? "https://www.youtube-nocookie.com/embed/" +
            encodeURIComponent(shortId)
          : "";
      }
    }

    return url.protocol === "https:" ? input : "";

  } catch {
    return "";
  }
}

// =================================
// عرض الكورسات
// =================================

function renderPlatform() {

  const platformList =
    document.getElementById("platform-courses-list");

  const myCoursesList =
    document.getElementById("my-courses-list");

  const homeEnrolledList =
    document.getElementById("home-enrolled-list");

  if (!platformList || !myCoursesList || !homeEnrolledList) {
    return;
  }

  platformList.innerHTML = "";
  myCoursesList.innerHTML = "";
  homeEnrolledList.innerHTML = "";

  // جميع الكورسات
  coursesData.forEach(course => {

    const isSubscribed =
      enrolledIds.includes(course.id);

    const btnText = isSubscribed
      ? "تم الاشتراك • افتح الكورس ✓"
      : "اشتراك مجاناً";

    const btnClass = isSubscribed
      ? "subscribe-btn subscribed"
      : "subscribe-btn";

    platformList.insertAdjacentHTML(
      "beforeend",
      `
      <div class="course-item">

        <div class="course-banner"
          onclick="handleCourseAction(${Number(course.id)})">

          <span class="badge-free">
            ${escapeHTML(course.badge || "مجاناً")}
          </span>

          <span>${escapeHTML(course.title)}</span>

        </div>

        <div class="course-info"
          onclick="handleCourseAction(${Number(course.id)})">

          <h4>${escapeHTML(course.title)}</h4>

          <p>${escapeHTML(course.desc || "")}</p>

        </div>

        <div class="course-footer">

          <button class="${btnClass}"
            onclick="handleCourseAction(${Number(course.id)})">

            ${btnText}

          </button>

        </div>

      </div>
      `
    );

  });

  // الكورسات المشترك فيها
  const enrolledCourses = coursesData.filter(course =>
    enrolledIds.includes(course.id)
  );

  if (enrolledCourses.length === 0) {

    const emptyHTML = `
      <div class="empty-state">

        <p>أنت لسه مش مشترك في أي كورس حالياً!</p>

        <button class="green-btn"
          onclick="showTab('platform-courses')">

          تصفح كورسات المنصة واشترك مجاناً

        </button>

      </div>
    `;

    myCoursesList.innerHTML = emptyHTML;
    homeEnrolledList.innerHTML = emptyHTML;

  } else {

    enrolledCourses.forEach(course => {

      const cardHTML = `
        <div class="course-item"
          onclick="openLesson(${Number(course.id)})">

          <div class="course-banner">

            <span class="badge-free">
              مشترك ✓
            </span>

            <span>${escapeHTML(course.title)}</span>

          </div>

          <div class="course-info">

            <h4>${escapeHTML(course.title)}</h4>

            <p>${escapeHTML(course.desc || "")}</p>

          </div>

          <div class="course-footer">

            <button class="subscribe-btn subscribed">
              دخول المحاضرة والفيديو ▶
            </button>

          </div>

        </div>
      `;

      myCoursesList.insertAdjacentHTML(
        "beforeend",
        cardHTML
      );

      homeEnrolledList.insertAdjacentHTML(
        "beforeend",
        cardHTML
      );

    });

  }

  // تحديث الإحصائيات
  document.getElementById("enrolled-count").textContent =
    enrolledCourses.length;

  const percent = coursesData.length > 0
    ? Math.round(
        (enrolledCourses.length / coursesData.length) * 100
      )
    : 0;

  document.getElementById("progress-val").textContent =
    percent + " %";

  document.getElementById("progress-bar").style.width =
    percent + "%";

}

// =================================
// الاشتراك في الكورسات
// =================================

function handleCourseAction(id) {

  if (!enrolledIds.includes(id)) {

    enrolledIds.push(id);

    localStorage.setItem(
      "we1code_enrolled",
      JSON.stringify(enrolledIds)
    );

    renderPlatform();

    alert(
      "تم الاشتراك في الكورس مجاناً بنجاح! هتلاقيه دلوقتي في صفحة كورساتي."
    );

  }

  openLesson(id);

}

// =================================
// التنقل بين الصفحات
// =================================

function showTab(tabName) {

  document.querySelectorAll(".tab-pane")
    .forEach(p => p.classList.remove("active"));

  document.querySelectorAll(".menu li")
    .forEach(m => m.classList.remove("active"));

  const tab = document.getElementById(
    "tab-" + tabName
  );

  if (tab) {
    tab.classList.add("active");
  }

  const navItem = document.getElementById(
    "nav-" + tabName
  );

  if (navItem) {
    navItem.classList.add("active");
  }

}

// =================================
// تشغيل الدروس وفيديوهات Mux
// =================================

function openLesson(id) {

  const course = coursesData.find(
    item => item.id === id
  );

  if (!course) return;

  document.getElementById("modal-title").textContent =
    course.title;

  document.getElementById("modal-desc").textContent =
    course.desc || "";

  const videoBox =
    document.getElementById("video-box");

  const videoUrl = normalizeVideoUrl(
    course.video || ""
  );

  if (videoUrl) {

    videoBox.innerHTML = `
      <iframe

        src="${escapeHTML(videoUrl)}"

        title="${escapeHTML(course.title)}"

        frameborder="0"

        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"

        allowfullscreen

        referrerpolicy="strict-origin-when-cross-origin">

      </iframe>
    `;

  } else {

    videoBox.innerHTML = `
      <p>لا يوجد فيديو مرفق بهذا الكورس حتى الآن.</p>
    `;

  }

  // الملزمة PDF
  const pdfBtn =
    document.getElementById("pdf-btn");

  const pdfUrl = (course.pdf || "").trim();

  if (
    pdfUrl &&
    /^https:\/\//i.test(pdfUrl)
  ) {

    pdfBtn.href = pdfUrl;
    pdfBtn.style.display = "inline-block";

  } else {

    pdfBtn.removeAttribute("href");
    pdfBtn.style.display = "none";

  }

  document.getElementById("lesson-modal").style.display =
    "flex";

}

// =================================
// لوحة الإدارة
// =================================

function openAdmin() {

  document.getElementById("admin-modal").style.display =
    "flex";

  document.getElementById("pass-screen").style.display =
    "block";

  document.getElementById("upload-screen").style.display =
    "none";

  document.getElementById("pass-error").textContent = "";

  document.getElementById("admin-pass").value = "";

}

function checkAdminPass() {

  const val =
    document.getElementById("admin-pass").value;

  if (val === SECRET_PASS) {

    document.getElementById("pass-screen").style.display =
      "none";

    document.getElementById("upload-screen").style.display =
      "block";

  } else {

    document.getElementById("pass-error").textContent =
      "كلمة السر غلط! جرب تاني.";

  }

}

// =================================
// إضافة كورس جديد
// =================================

function saveCourse() {

  const title =
    document.getElementById("c-title").value.trim();

  const badge =
    document.getElementById("c-badge").value.trim() ||
    "مجاناً";

  const rawVideo =
    document.getElementById("c-video").value.trim();

  const pdf =
    document.getElementById("c-pdf").value.trim();

  const desc =
    document.getElementById("c-desc").value.trim();

  if (!title) {

    alert("اكتب اسم الكورس الأول!");

    return;

  }

  const video = normalizeVideoUrl(rawVideo);

  if (rawVideo && !video) {

    alert(
      "رابط الفيديو أو Playback ID غير صحيح. راجع البيانات وحاول تاني."
    );

    return;

  }

  if (pdf && !/^https:\/\//i.test(pdf)) {

    alert(
      "رابط الملزمة لازم يبدأ بـ https://"
    );

    return;

  }

  const newCourse = {

    id: Date.now(),

    title: title,

    badge: badge,

    isFree: true,

    video: video,

    pdf: pdf,

    desc: desc

  };

  coursesData.unshift(newCourse);

  localStorage.setItem(
    "we1code_data",
    JSON.stringify(coursesData)
  );

  renderPlatform();

  // تفريغ الخانات
  document.getElementById("c-title").value = "";

  document.getElementById("c-badge").value =
    "مجاناً";

  document.getElementById("c-video").value = "";

  document.getElementById("c-pdf").value = "";

  document.getElementById("c-desc").value = "";

  closeModal("admin-modal");

  alert(
    "تمت إضافة الكورس بنجاح على هذا الجهاز والمتصفح!"
  );

}

// =================================
// إغلاق النوافذ
// =================================

function closeModal(id) {

  document.getElementById(id).style.display =
    "none";

  if (id === "lesson-modal") {

    document.getElementById("video-box").innerHTML =
      "";

  }

}

// =================================
// تشغيل We1Code Lab
// =================================

function runCode() {

  const code =
    document.getElementById("code-editor").value;

  document.getElementById("code-preview").srcdoc =
    code;

}

// إغلاق النافذة عند الضغط خارجها
document.querySelectorAll(".modal").forEach(modal => {

  modal.addEventListener("click", event => {

    if (event.target === modal) {

      modal.style.display = "none";

    }

  });

});

// =================================
// تشغيل المنصة
// =================================

renderPlatform();

runCode();