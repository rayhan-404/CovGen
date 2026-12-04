import { extractFields } from "@/lib/cover-template";
import style1Css from "@/data/cover-styles/style1.css?raw";
import style2Css from "@/data/cover-styles/style2.css?raw";
import style3Css from "@/data/cover-styles/style3.css?raw";

const FIELD_KEYS = [
  "universityName",
  "departmentFull",
  "assignmentType",
  "borderStyle",
  "courseTitle",
  "courseCode",
  "studentName",
  "studentId",
  "semester",
  "section",
  "teacherName",
  "teacherDesignation",
  "submissionDate",
];

const COMMON_DEFAULTS = {
  universityName: "North Western University",
  assignmentType: "Assignment",
  courseTitle: "Computer Fundamentals",
  courseCode: "CSE-1101",
  studentName: "M Rayhan",
  studentId: "20242025010",
  semester: "Fall-24",
  section: "A",
  teacherName: "Md. Asaduzzaman",
  teacherDesignation: "Assistant Professor",
  submissionDate: "20/12/2024",
};

const style1Template = `<style>${style1Css}</style>
<div id="cover-page" class="a4-sheet border-{{borderStyle}}">
  <div class="header-section">
    <img src="/styles/style1-title.png" alt="North Western University" class="header-logo">
  </div>
  <div class="dept-line"><span>{{departmentFull}}</span></div>
  <div class="logo-container">
    <img src="/styles/style2-logo.jpg" id="main-logo" alt="NWU">
  </div>
  <div class="work-type-container"><span class="work-type-text">{{assignmentType}}</span></div>
  <div class="course-info">
    <div class="info-row">
      <span class="info-label">Course Title:</span><span class="info-val">{{courseTitle}}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Course Code:</span><span class="info-val">{{courseCode}}</span>
    </div>
  </div>
  <div class="submission-area">
    <div class="sub-col">
      <span class="sub-head">Submitted By</span>
      <div class="sub-content">
        <span class="name-bold">{{studentName}}</span>
        <div>Student ID: {{studentId}}</div>
        <div>{{semester}}, Sec-{{section}}</div>
      </div>
    </div>
    <div class="sub-col">
      <span class="sub-head">Submitted To</span>
      <div class="sub-content">
        <span class="name-bold">{{teacherName}}</span>
        <div>{{teacherDesignation}}</div>
      </div>
    </div>
  </div>
  <div class="date-section">Date of Submission: {{submissionDate}}</div>
</div>`;

const style2Template = `<style>${style2Css}</style>
<div id="cover-page" class="a4-sheet border-{{borderStyle}}">
  <div class="nsu-header">
    <div class="nsu-logo-wrap">
      <img src="/styles/style2-logo.jpg" alt="NWU Logo">
    </div>
    <div class="nsu-uni-name">
      <span class="uni-title">{{universityName}}</span>
      <span class="uni-sub">{{departmentFull}}</span>
    </div>
  </div>
  <div style="flex:2"></div>
  <div class="work-type-container"><span class="work-type-text">{{assignmentType}}</span></div>
  <div style="flex:1.5"></div>
  <div class="course-info">
    <div class="info-row">
      <span class="info-label">Course Title</span><span class="info-colon">:</span>
      <span class="info-val">{{courseTitle}}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Course Code</span><span class="info-colon">:</span>
      <span class="info-val">{{courseCode}}</span>
    </div>
  </div>
  <div style="flex:2"></div>
  <div class="submission-area">
    <div class="sub-col">
      <span class="sub-head">Submitted By:</span>
      <div class="sub-content">
        <div>Name: {{studentName}}</div>
        <div>ID: {{studentId}}</div>
        <div>{{semester}}, Sec-{{section}}</div>
      </div>
    </div>
    <div class="sub-col">
      <span class="sub-head">Submitted To:</span>
      <div class="sub-content">
        <div>Name: {{teacherName}}</div>
        <div>{{teacherDesignation}}</div>
      </div>
    </div>
  </div>
  <div style="flex:1.8"></div>
  <div class="date-section">
    <span class="date-text">Date of Submission: {{submissionDate}}</span>
  </div>
</div>`;

const style3Template = `<style>${style3Css}</style>
<div id="cover-page" class="border-{{borderStyle}}">
  <div style="flex:1.8"></div>
  <div class="nwu-logo-wrap">
    <img src="/styles/style3-logo.jpg" alt="NWU">
  </div>
  <div style="flex:1.2"></div>
  <div class="nwu-uni-block">
    <span class="nwu-uni-title">{{universityName}}, Khulna</span>
    <span class="nwu-uni-dept">{{departmentFull}}</span>
  </div>
  <div style="flex:1"></div>
  <div class="nwu-type-wrap">
    <div class="nwu-type-box"><span class="nwu-type-text">{{assignmentType}}</span></div>
  </div>
  <div style="flex:1"></div>
  <table class="nwu-course-table">
    <tbody>
      <tr>
        <td class="nwu-cd-label" rowspan="2">Course Details</td>
        <td class="nwu-cd-row"><strong>Course Title</strong>: <em>{{courseTitle}}</em></td>
      </tr>
      <tr><td class="nwu-cd-row"><strong>Course code</strong>: <em>{{courseCode}}</em></td></tr>
    </tbody>
  </table>
  <div style="flex:2.2"></div>
  <table class="nwu-sub-table">
    <thead><tr><th>Submitted To</th><th>Submitted By</th></tr></thead>
    <tbody>
      <tr>
        <td>
          <span class="nwu-to-name">{{teacherName}}</span>
          <span class="nwu-to-desig">{{teacherDesignation}}</span>
        </td>
        <td>
          <div class="nwu-by-row"><span class="nwu-by-key">Student Name</span><span class="nwu-by-colon">:</span><span class="nwu-by-val">{{studentName}}</span></div>
          <div class="nwu-by-row"><span class="nwu-by-key">Student Id</span><span class="nwu-by-colon">:</span><span class="nwu-by-val">{{studentId}}</span></div>
          <div class="nwu-by-row"><span class="nwu-by-key">Semester &amp; Sec</span><span class="nwu-by-colon">:</span><span class="nwu-by-val">{{semester}}, {{section}}</span></div>
        </td>
      </tr>
    </tbody>
  </table>
  <div style="flex:1.2"></div>
  <div class="nwu-date-row">
    <span class="nwu-date-label">Date of submission</span><span>:</span><span>{{submissionDate}}</span>
  </div>
  <div style="flex:1"></div>
</div>`;

const styles = [
  {
    _id: "classic-border",
    name: "NWU Classic",
    category: "Traditional cover page",
    department: "CSE",
    thumbnail: "/styles/style1-preview.png",
    template: style1Template,
    defaults: {
      ...COMMON_DEFAULTS,
      departmentFull: "Department of Computer Science and Engineering",
      borderStyle: "simple",
    },
    borderOptions: [
      { value: "simple", label: "সিম্পল বক্স" },
      { value: "double", label: "ডাবল লাইন" },
      { value: "thick-blue", label: "মোটা কমলা" },
      { value: "dotted", label: "ডট" },
      { value: "none", label: "বর্ডার ছাড়া" },
    ],
  },
  {
    _id: "university-header",
    name: "NWU Header",
    category: "University logo header",
    department: "CSE",
    thumbnail: "/styles/style2-preview.png",
    template: style2Template,
    defaults: {
      ...COMMON_DEFAULTS,
      departmentFull: "Department of Computer Science and Engineering",
      borderStyle: "simple",
    },
    borderOptions: [
      { value: "simple", label: "সিম্পল বক্স" },
      { value: "double", label: "ডাবল লাইন" },
      { value: "thick-blue", label: "মোটা কমলা" },
      { value: "dotted", label: "ডট" },
      { value: "none", label: "বর্ডার ছাড়া" },
    ],
  },
  {
    _id: "orange-accent",
    name: "NWU Orange",
    category: "Orange accent cover",
    department: "CSE",
    thumbnail: "/styles/style3-preview.png",
    template: style3Template,
    defaults: {
      ...COMMON_DEFAULTS,
      departmentFull: "Department Of Computer Science And Engineering (CSE)",
      studentId: "202420250100",
      courseTitle: "Course Title",
      courseCode: "CSE-0000",
      teacherName: "Teacher Name",
      teacherDesignation: "Designation",
      submissionDate: "DD/MM/YYYY",
      borderStyle: "default",
    },
    borderOptions: [
      { value: "default", label: "কমলা বর্ডার" },
      { value: "simple", label: "কালো বর্ডার" },
      { value: "double", label: "ডাবল লাইন" },
      { value: "thick-blue", label: "মোটা নীল" },
      { value: "thick-green", label: "মোটা সবুজ" },
      { value: "dotted", label: "ডট বর্ডার" },
      { value: "dashed", label: "ড্যাশ বর্ডার" },
      { value: "bold-black", label: "বোল্ড কালো" },
      { value: "thin-red", label: "পাতলা লাল" },
      { value: "none", label: "বর্ডার ছাড়া" },
    ],
  },
];

export const LOCAL_COVER_STYLES = styles.map((style) => ({
  ...style,
  htmlCode: style.template,
  fields: extractFields(FIELD_KEYS.map((key) => `{{${key}}}`).join(" ")).map((field) => ({
    ...field,
    defaultValue: style.defaults[field.key] || "",
    ...(field.key === "borderStyle" ? { options: style.borderOptions } : {}),
  })),
  published: true,
}));

export function getLocalCoverStyle(styleId) {
  return LOCAL_COVER_STYLES.find((style) => style._id === styleId);
}
