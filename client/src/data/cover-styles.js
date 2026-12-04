import { extractFields } from "@/lib/cover-template";

const COMMON_FIELDS = [
  "{{universityName}}",
  "{{departmentFull}}",
  "{{assignmentType}}",
  "{{courseTitle}}",
  "{{courseCode}}",
  "{{studentName}}",
  "{{studentId}}",
  "{{semester}}",
  "{{section}}",
  "{{teacherName}}",
  "{{teacherDesignation}}",
  "{{submissionDate}}",
];

const styles = [
  {
    _id: "classic-border",
    name: "Classic Academic",
    category: "Double-border traditional",
    department: "CSE",
    thumbnail: "/styles/style1-preview.png",
    htmlCode: `<style>
      .a4-sheet { width:794px; min-height:1123px; margin:auto; padding:24px;
        background:#fff; color:#171717; font-family:Georgia,serif; }
      .frame { min-height:1075px; border:5px double #333; padding:52px 44px;
        display:flex; flex-direction:column; }
      .university { font:900 34px Arial,sans-serif; letter-spacing:-1px; }
      .department { margin-top:8px; font:bold 17px Arial,sans-serif; }
      .title { margin:150px 0 42px; text-align:center; font-size:30px;
        font-weight:bold; text-decoration:underline; }
      .course { text-align:center; line-height:2; font-size:18px; }
      .people { display:grid; grid-template-columns:1fr 1fr; margin-top:74px;
        padding:24px; border:1px solid #ddd; border-radius:8px; background:#fafafa; }
      .people section+section { border-left:1px solid #ddd; padding-left:28px; }
      .people h3 { font-size:14px; text-decoration:underline; }
      .date { margin-top:auto; text-align:center; font-weight:bold; }
    </style>
    <main class="a4-sheet"><div class="frame">
      <header><div class="university">{{universityName}}</div><div class="department">{{departmentFull}}</div></header>
      <h1 class="title">{{assignmentType}}</h1>
      <div class="course">Course Title: <b>{{courseTitle}}</b><br/>Course Code: <b>{{courseCode}}</b></div>
      <div class="people">
        <section><h3>SUBMITTED BY</h3><b>{{studentName}}</b><p>Student ID: {{studentId}}<br/>{{semester}}, Sec-{{section}}</p></section>
        <section><h3>SUBMITTED TO</h3><b>{{teacherName}}</b><p>{{teacherDesignation}}<br/>{{departmentFull}}</p></section>
      </div>
      <div class="date">Date of Submission: {{submissionDate}}</div>
    </div></main>`,
  },
  {
    _id: "university-header",
    name: "University Header",
    category: "Formal logo layout",
    department: "CSE",
    thumbnail: "/styles/style2-preview.png",
    htmlCode: `<style>
      .a4-sheet { width:794px; min-height:1123px; margin:auto; padding:54px;
        border:2px solid #171717; background:#fff; color:#171717; font-family:Georgia,serif; }
      .brand { display:flex; align-items:center; gap:24px; border-bottom:2px solid #171717; padding-bottom:22px; }
      .brand img { width:92px; height:92px; object-fit:contain; }
      .brand h1 { margin:0; font-size:32px; font-weight:normal; }
      .brand p { margin:8px 0 0; font-size:15px; font-weight:bold; }
      .title { margin:145px 0 100px; text-align:center; font-size:36px; text-decoration:underline; }
      .course { line-height:2.2; font-size:18px; }
      .people { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-top:150px; }
      .people section { min-height:220px; padding:22px; border:2px solid #222; border-radius:16px; }
      .people h3 { margin-top:0; font-size:16px; text-decoration:underline; }
      .date { margin-top:145px; font-size:14px; }
    </style>
    <main class="a4-sheet">
      <header class="brand"><img src="/styles/style2-logo.jpg" alt="University logo"/>
        <div><h1>{{universityName}}</h1><p>{{departmentFull}}</p></div></header>
      <h2 class="title">{{assignmentType}}</h2>
      <div class="course"><b>Course Title</b>: {{courseTitle}}<br/><b>Course Code</b>: {{courseCode}}</div>
      <div class="people">
        <section><h3>Submitted By:</h3><p>Name: {{studentName}}</p><p>ID: {{studentId}}</p><p>{{semester}}, Sec-{{section}}</p></section>
        <section><h3>Submitted To:</h3><p>Name: {{teacherName}}</p><p>{{teacherDesignation}}</p><p>{{departmentFull}}</p></section>
      </div>
      <p class="date">Date of Submission: {{submissionDate}}</p>
    </main>`,
  },
  {
    _id: "orange-accent",
    name: "Orange Accent",
    category: "Modern university style",
    department: "CSE",
    thumbnail: "/styles/style3-preview.png",
    htmlCode: `<style>
      .a4-sheet { width:794px; min-height:1123px; margin:auto; padding:72px 56px;
        border:3px solid #ed7626; background:#fff; color:#202020; font-family:Georgia,serif; text-align:center; }
      .logo { width:140px; height:140px; object-fit:contain; margin:24px auto 54px; }
      .university { font-size:32px; }
      .department { margin-top:10px; font-size:15px; }
      .title { display:inline-block; margin:62px auto 56px; padding:17px 58px;
        border:2px solid #333; border-radius:20px 20px 0 0; background:#fff0e4;
        color:#c54d13; font-size:24px; }
      .course { margin:0 auto; border-collapse:collapse; text-align:left; }
      .course td { padding:12px 18px; border:1px solid #777; }
      .people { display:grid; grid-template-columns:1fr 1fr; margin-top:112px; text-align:left; }
      .people section { min-height:190px; padding:20px; border:1px solid #777; }
      .people h3 { margin:0 0 14px; text-align:center; font-size:15px; }
      .date { margin-top:82px; font-weight:bold; }
    </style>
    <main class="a4-sheet">
      <img class="logo" src="/styles/style3-logo.jpg" alt="University logo"/>
      <div class="university">{{universityName}}</div><div class="department">{{departmentFull}}</div>
      <h2 class="title">{{assignmentType}}</h2>
      <table class="course"><tbody><tr><th rowspan="2">Course Details</th><td><b>Course Title:</b> {{courseTitle}}</td></tr>
        <tr><td><b>Course Code:</b> {{courseCode}}</td></tr></tbody></table>
      <div class="people">
        <section><h3>Submitted To</h3><b>{{teacherName}}</b><p>{{teacherDesignation}}<br/>{{departmentFull}}</p></section>
        <section><h3>Submitted By</h3><p>Student Name: {{studentName}}</p><p>Student ID: {{studentId}}</p><p>{{semester}}, {{section}}</p></section>
      </div>
      <p class="date">Date of submission: {{submissionDate}}</p>
    </main>`,
  },
];

export const LOCAL_COVER_STYLES = styles.map((style) => ({
  ...style,
  fields: extractFields(COMMON_FIELDS.join(" ")),
  published: true,
}));

export function getLocalCoverStyle(styleId) {
  return LOCAL_COVER_STYLES.find((style) => style._id === styleId);
}
