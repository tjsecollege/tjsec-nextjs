import { Fragment } from "react";
import DeptMegaNav from "./DeptMegaNav";
import PeopleCarousel from "./PeopleCarousel";
import DeptPhotoSlider from "./DeptPhotoSlider";
import EventSlider from "./EventSlider";
import MouTabsViewer from "./MouTabsViewer";
import YearGroupedVisits from "./YearGroupedVisits";
import LabAccordion from "./LabAccordion";
import ProgrammeTabs from "./ProgrammeTabs";
import DeptHeroSlider from "./DeptHeroSlider";
import ZoomableImage from "./ZoomableImage";
import PublicationYearTabs from "./PublicationYearTabs";
import PatentYearTabs from "./PatentYearTabs";
import BookYearTabs from "./BookYearTabs";
import { ZoomableGrid } from "../components/AlbumGallery";

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

// Area of Consultancy is hidden for these departments only (per request).
const HIDE_CONSULTANCY = ["cse", "it", "aids", "aiml"];

const MENU = [
  {
    label: "About",
    children: [
      { href: "#about", label: "About us" },
      { href: "#vision-mission", label: "Vision and Mission" },
      { href: "#hod", label: "HOD's Desk" },
      { href: "#magazine", label: "Magazine" },
    ],
  },
  {
    label: "People",
    children: [
      { href: "#faculty", label: "Faculty" },
      { href: "#staff", label: "Non-Teaching" },
    ],
  },
  {
    label: "Academics",
    children: [
      { href: "#programmes", label: "Programme Offered" },
      { href: "#bos", label: "BOS" },
      { href: "#curriculum", label: "Curriculum & Syllabi" },
    ],
  },
  {
    label: "Industry Interface",
    children: [
      { href: "#mou", label: "MOU's" },
      { href: "#consultancy", label: "Area of Consultancy" },
      { href: "#industry-visits", label: "Industry Visits" },
      { href: "#internships", label: "Internship" },
    ],
  },
  {
    label: "Research",
    children: [
      { href: "#publication", label: "Publication" },
      { href: "#patent", label: "Patent" },
      { href: "#books-chapters", label: "Books & Chapters" },
    ],
  },
  {
    label: "Facilities",
    children: [{ href: "#facilities", label: "Department Laboratories" }],
  },
  {
    label: "Events",
    children: [
      { href: "#conferences", label: "Conference" },
      { href: "#fdp-workshop", label: "Guest Lecturer, FDP & Workshop" },
      { href: "#value-added-course", label: "Value Added Course" },
      { href: "#symposium", label: "Symposium" },
      { href: "#seminars", label: "Seminars & Activities" },
    ],
  },
  {
    label: "Placements",
    children: [
      { href: "#recruiters", label: "Major Recruiters" },
      { href: "#placed-students", label: "Placed Students" },
    ],
  },
  {
    label: "Achievements",
    children: [
      { href: "#faculty-achievements", label: "Faculty Achievements" },
      { href: "#students-achievements", label: "Students Achievements" },
      { href: "#co-curricular", label: "Co-Curricular" },
      { href: "#extra-curricular", label: "Extra-Curricular" },
    ],
  },
  {
    label: "Others",
    children: [
      { href: "#gallery", label: "Gallery" },
      { href: "#alumni", label: "Alumni Interactions" },
      { href: "#distinguished-alumni", label: "Distinguished Alumni" },
      { href: "#entrepreneurship", label: "Entrepreneurship" },
    ],
  },
];

const FDP_CATEGORIES = {
  guest_lecture: "Guest Lecture",
  workshop: "Workshop",
  fdp_organised: "FDP Organised",
  fdp_attended: "FDP Attended",
};

const PENDING = <p className="tjs-dept-pending">Content coming soon.</p>;

// ---- Helpers turning WordPress rows into what the shared components expect ----

function list(value) {
  return Array.isArray(value) ? value : [];
}

// Rows grouped by their `year` ("2023-24" or 2016), newest first, admin order
// kept within a year; rows without a year come last (year "").
// -> [{ year, items }] for the year-tab sections (Patent, Books & Chapters).
function yearGroups(rows) {
  const key = (r) => (r.year ? String(r.year) : "");
  return [...new Set(rows.map(key))]
    .sort((a, b) => (a === "" ? 1 : b === "" ? -1 : b.localeCompare(a)))
    .map((year) => ({ year, items: rows.filter((r) => key(r) === year) }));
}

// Dated rows newest first (dates come as "2025-02-27"); rows without a date
// keep their admin order after the dated ones.
function latestFirst(value, field = "start_date") {
  return list(value)
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      const da = a.row[field] || "";
      const db = b.row[field] || "";
      if (da === db) return a.i - b.i;
      if (!da) return 1;
      if (!db) return -1;
      return db.localeCompare(da);
    })
    .map(({ row }) => row);
}

// "2025-02-27" -> "27-02-2025"
function formatDate(ymd, sep = "-") {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || "");
  return m ? [m[3], m[2], m[1]].join(sep) : ymd || "";
}

function dateRange(start, end) {
  const from = formatDate(start);
  return end && end !== start ? `${from} to ${formatDate(end)}` : from;
}

function paragraphs(text) {
  return (text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function lines(text) {
  return (text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function photos(gallery, fallbackAlt) {
  return list(gallery).map((p) => ({ src: p.url, alt: p.alt || fallbackAlt }));
}

function docLinks(rows) {
  return list(rows)
    .filter((r) => r.document?.url)
    .map((r) => ({ label: r.title, href: r.document.url }));
}

function joinNonEmpty(parts, sep) {
  return parts.filter(Boolean).join(sep);
}

// Untitled rows become a numbered list; a row may hold several items
// separated by blank lines. Titled rows keep their own heading.
function outcomes(rows) {
  let number = 0;
  return list(rows).flatMap((row) => {
    if (row.title) return [{ title: row.title, text: row.text || "" }];
    return paragraphs(row.text).map((text) => ({ number: ++number, text }));
  });
}

function toSlide(row, category) {
  const imgs = list(row.photos).map((p) => p.url);
  return {
    title: row.title,
    date: dateRange(row.start_date, row.end_date),
    category,
    img: imgs[0],
    imgs,
    desc: row.description || "",
  };
}

function toYearEntry(row) {
  return {
    title: row.title,
    date: dateRange(row.start_date, row.end_date),
    desc: row.description || "",
    people: list(row.coordinators).filter((p) => p.name),
    imgs: photos(row.photos, row.title),
  };
}

function fdpSlide(row) {
  const slide = toSlide(row, FDP_CATEGORIES[row.type] || "Event");
  slide.desc = joinNonEmpty(
    [
      row.description,
      row.organised_by && `Organised by: ${row.organised_by}`,
      row.attended_by && `Attended by: ${row.attended_by}`,
      ...list(row.schedule).map((d) => joinNonEmpty([formatDate(d.date), joinNonEmpty([d.topic, d.speaker], " — ")], ": ")),
    ],
    "\n\n"
  );
  return slide;
}

function stripQuotes(text) {
  return (text || "").trim().replace(/^["“”']+|["“”']+$/g, "");
}

function LinkList({ items }) {
  if (!items.length) return PENDING;
  return (
    <div className="tjs-dept-link-list">
      {items.map((item) => (
        <a href={item.href} target="_blank" rel="noopener" key={item.label + item.href}>
          <span>{item.label}</span>
          <span className="tjs-dept-link-arrow">
            <ArrowIcon />
          </span>
        </a>
      ))}
    </div>
  );
}

// Area of Consultancy: a table when any row has the optional details (academic
// year, investigators, funding agency, type, amount); otherwise the document list.
function Consultancy({ rows }) {
  const items = list(rows);
  const detailed = items.some((r) => r.year || r.investigators || r.agency || r.agency_type || r.amount);
  if (!detailed) return <LinkList items={docLinks(items)} />;
  const sorted = items
    .map((r, i) => ({ r, i }))
    .sort((a, b) => (b.r.year || "").localeCompare(a.r.year || "") || a.i - b.i)
    .map(({ r }) => r);
  return (
    <div className="tjs-dept-table-wrap">
      <table className="tjs-dept-table tjs-consultancy-table">
        <thead>
          <tr>
            <th>Academic Year</th>
            <th>Project / Consultancy</th>
            <th>Principal Investigator / Co-investigator</th>
            <th>Funding Agency</th>
            <th>Amount Sanctioned (₹ Lakhs)</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={r.title + i}>
              <td>{r.year}</td>
              <td>
                {r.document?.url ? (
                  <a href={r.document.url} target="_blank" rel="noopener">
                    {r.title} <i className="ri-external-link-line" aria-hidden="true"></i>
                  </a>
                ) : (
                  r.title
                )}
              </td>
              <td>{r.investigators}</td>
              <td>
                {r.agency}
                {r.agency_type && <span className="tjs-consultancy-type">{r.agency_type}</span>}
              </td>
              <td>{r.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Slider({ rows, category }) {
  const items = latestFirst(rows).map((r) => toSlide(r, category));
  return items.length ? <EventSlider items={items} /> : PENDING;
}

// Students Achievements has two kinds of entries in admin: cards with photos
// (shown as a slider, like Faculty Achievements) and documents (a link list).
// Either, both or neither may be filled.
function StudentAchievements({ cards, documents }) {
  const slides = latestFirst(cards).map((r) => toSlide(r, "Student Achievement"));
  const docs = docLinks(documents);
  if (!slides.length && !docs.length) return PENDING;
  return (
    <>
      {slides.length > 0 && <EventSlider items={slides} />}
      {docs.length > 0 && (
        <div className={slides.length ? "tjs-dept-achievement-docs" : undefined}>
          <LinkList items={docs} />
        </div>
      )}
    </>
  );
}

function YearList({ rows, title }) {
  const items = latestFirst(rows).map(toYearEntry);
  return items.length ? <YearGroupedVisits items={items} title={title} /> : PENDING;
}

function Html({ html }) {
  return <div className="tjs-dept-richtext" dangerouslySetInnerHTML={{ __html: html }} />;
}

// ---- Page ----

export default function DepartmentPage({ dept }) {
  const showConsultancy = !HIDE_CONSULTANCY.includes(dept.slug);
  const heroImages = photos(dept.hero_images, `${dept.title} at T.J.S Engineering College`);
  const toppers = list(dept.toppers).map((t) => ({ name: t.name, photo: t.photo?.url, role: t.details }));
  const faculty = list(dept.faculty).map((f) => ({
    name: f.name,
    photo: f.photo?.url,
    role: joinNonEmpty([f.designation, f.qualification], ", "),
    spec: joinNonEmpty([f.aicte_id && `AICTE ID: ${f.aicte_id}`, f.au_fin && `AU-FIN: ${f.au_fin}`], "\n"),
  }));
  const nonTeaching = list(dept.non_teaching);
  const mission = list(dept.mission).filter((m) => m.point);

  const programmes = list(dept.programmes).map((p) => ({
    name: p.programme_name,
    peos: outcomes(p.peos),
    pos: outcomes(p.pos),
    psos: outcomes(p.psos),
  }));

  const bosMembers = list(dept.bos_members)
    .map((g) => ({ position: g.position, members: list(g.members).filter((m) => m.name || m.details) }))
    .filter((g) => g.members.length);
  const bosMeta = [
    dept.bos_meeting_date && ["Date & Time of the Meeting", joinNonEmpty([formatDate(dept.bos_meeting_date, "."), dept.bos_meeting_time], " & ")],
    dept.bos_meeting_number && ["BoS Meeting Number", dept.bos_meeting_number],
    dept.bos_venue && ["Venue", dept.bos_venue],
  ].filter(Boolean);

  // MoUs without an uploaded PDF still get a tab (the viewer shows a note instead).
  const mous = list(dept.mous)
    .filter((m) => m.company)
    .map((m) => ({
      label: m.signed_date ? `${m.company} (${formatDate(m.signed_date, ".")})` : m.company,
      href: m.document?.url || "",
      company: m.company,
      date: formatDate(m.signed_date, "."),
    }));

  const internships = latestFirst(dept.internships);
  const publications = list(dept.publications);
  const patents = list(dept.patents);
  const patentGroups = yearGroups(patents);
  const patentHasStatus = patents.some((p) => p.status);
  const books = list(dept.books);
  const bookGroups = yearGroups(books);

  const labs = list(dept.labs).map((lab, i) => {
    const subLabs = list(lab.sub_labs).map((s) => ({
      name: s.name,
      label: "About the Laboratory",
      paragraphs: paragraphs(s.description),
      imgs: photos(s.photos, s.name),
    }));
    return {
      name: `${i + 1}. ${lab.name}`,
      label: "About the Laboratory",
      paragraphs: paragraphs(lab.description),
      imgs: photos(lab.photos, lab.name),
      ...(subLabs.length ? { subLabs } : {}),
    };
  });

  const fdpSlides = latestFirst(dept.fdp_workshops).map(fdpSlide);
  const courses = latestFirst(dept.value_added_courses);
  const recruiters = list(dept.recruiters).filter((r) => r.logo?.url);
  const placed = latestFirst(dept.placed_students, "placed_date").map((s) => ({
    name: s.name,
    photo: s.photo?.url,
    role: s.company,
    spec: joinNonEmpty([formatDate(s.placed_date), s.package], " · "),
  }));
  const gallery = photos(dept.gallery, `${dept.title} gallery`);
  const distinguished = list(dept.distinguished_alumni);
  const consultancy = list(dept.consultancy);

  // Which sections have something to show, in page order. A section without data
  // is left out of the page and of the menu above it (a menu group with no
  // sections goes too); it appears by itself once the data is added in WordPress.
  // Each test matches what the section itself renders.
  const has = {
    about: Boolean(dept.about_content),
    "vision-mission": Boolean(dept.vision || mission.length),
    hod: Boolean(dept.hod_message || dept.hod_name),
    magazine: docLinks(dept.magazines).length > 0,
    faculty: faculty.length > 0,
    staff: nonTeaching.length > 0,
    programmes: programmes.length > 0,
    bos: bosMembers.length > 0 || bosMeta.length > 0,
    curriculum: docLinks(dept.curriculum_documents).length > 0,
    mou: mous.length > 0 || Boolean(dept.mou_intro),
    consultancy:
      showConsultancy &&
      (consultancy.some((r) => r.year || r.investigators || r.agency || r.agency_type || r.amount) || docLinks(consultancy).length > 0),
    "industry-visits": list(dept.industry_visits).length > 0,
    internships: internships.length > 0,
    publication: publications.length > 0,
    patent: patents.length > 0,
    "books-chapters": books.length > 0,
    facilities: labs.length > 0,
    conferences: list(dept.conferences).length > 0,
    "fdp-workshop": fdpSlides.length > 0,
    "value-added-course": courses.length > 0,
    symposium: list(dept.symposiums).length > 0,
    seminars: list(dept.seminars).length > 0,
    recruiters: recruiters.length > 0,
    "placed-students": placed.length > 0,
    "faculty-achievements": list(dept.faculty_achievements).length > 0,
    "students-achievements": list(dept.student_achievement_cards).length > 0 || docLinks(dept.student_achievements).length > 0,
    "co-curricular": list(dept.co_curricular).length > 0,
    "extra-curricular": list(dept.extra_curricular).length > 0,
    gallery: gallery.length > 0,
    alumni: list(dept.alumni_interactions).length > 0,
    "distinguished-alumni": distinguished.length > 0,
    entrepreneurship: list(dept.entrepreneurs).length > 0,
  };
  // Shaded and plain sections keep alternating over the sections that are shown.
  const shown = Object.keys(has).filter((id) => has[id]);
  const sectionClass = (id) => "tjs-dept-section" + (shown.indexOf(id) % 2 === 1 ? " tjs-dept-section-alt" : "");
  const menu = MENU.map((group) => ({ ...group, children: group.children.filter((c) => has[c.href.slice(1)]) })).filter(
    (group) => group.children.length
  );

  return (
    <>
      <section className="tjs-dept-hero-split">
        <div className="tjs-dept-hero-text">
          <span className="tjs-dept-hero-label">{dept.hero_label || "Department"}</span>
          <h1>{dept.title}</h1>
          {dept.hero_description && <p>{dept.hero_description}</p>}
        </div>
        {heroImages.length > 0 && (
          <div className="tjs-dept-hero-image">
            <DeptHeroSlider images={heroImages} />
          </div>
        )}
      </section>

      <div className="tjs-dept-page">
        <DeptMegaNav categories={menu} />

        {toppers.length > 0 && (
          <div className="tjs-dept-toppers-top">
            <h3>Academic Toppers</h3>
            <PeopleCarousel items={toppers} />
          </div>
        )}

        {has["about"] && (
          <section id="about" className={sectionClass("about")}>
            <h2>About us</h2>
            {dept.about_content ? <Html html={dept.about_content} /> : PENDING}
          </section>
        )}

        {has["vision-mission"] && (
          <section id="vision-mission" className={sectionClass("vision-mission")}>
            <h2>Vision and Mission</h2>
            {dept.vision || mission.length ? (
              <div className="tjs-dept-grid-2">
                <div className="tjs-dept-card">
                  <h3>Vision</h3>
                  <p>{dept.vision}</p>
                </div>
                <div className="tjs-dept-card">
                  <h3>Mission</h3>
                  <ul>
                    {mission.map((m, i) => (
                      <li key={i}>{m.point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["hod"] && (
          <section id="hod" className={sectionClass("hod")}>
            <h2>HOD&apos;s Desk</h2>
            {dept.hod_message || dept.hod_name ? (
              <div className="tjs-dept-hod">
                <div className="tjs-dept-hod-photo">
                  {dept.hod_photo?.url && <img loading="lazy" src={dept.hod_photo.url} alt={dept.hod_photo.alt || `${dept.hod_name}, Head of Department`} />}
                </div>
                <div className="tjs-dept-hod-message">
                  {dept.hod_message_title && <h3>{dept.hod_message_title}</h3>}
                  {dept.hod_message && <Html html={dept.hod_message} />}
                  {dept.hod_quote && <p className="tjs-dept-hod-quote">&ldquo;{stripQuotes(dept.hod_quote)}&rdquo;</p>}
                  {(dept.hod_name || dept.hod_position || dept.hod_designation) && (
                    <p className="tjs-dept-hod-sign">
                      {[dept.hod_name, dept.hod_position, dept.hod_designation].filter(Boolean).map((line, i) => (
                        <Fragment key={i}>
                          {i > 0 && <br />}
                          {line}
                        </Fragment>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["magazine"] && (
          <section id="magazine" className={sectionClass("magazine")}>
            <h2>Magazine</h2>
            <LinkList items={docLinks(dept.magazines)} />
          </section>
        )}

        {has["faculty"] && (
          <section id="faculty" className={sectionClass("faculty")}>
            <h2>Faculty</h2>
            {faculty.length ? <PeopleCarousel items={faculty} className="tjs-people-carousel-faculty" /> : PENDING}
          </section>
        )}

        {has["staff"] && (
          <section id="staff" className={sectionClass("staff")}>
            <h2>Non-Teaching</h2>
            {nonTeaching.length ? (
              <div className="tjs-dept-people-grid">
                {nonTeaching.map((s, i) => (
                  <div className="tjs-dept-people-card" key={s.name + i}>
                    <div className="tjs-dept-people-photo">
                      {s.photo?.url ? <img loading="lazy" src={s.photo.url} alt={s.photo.alt || s.name} /> : <span>Photo</span>}
                    </div>
                    <h4>{s.name}</h4>
                    <p className="tjs-dept-people-role">{s.designation}</p>
                  </div>
                ))}
              </div>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["programmes"] && (
          <section id="programmes" className={sectionClass("programmes")}>
            <h2>Programme Offered</h2>
            {programmes.length ? <ProgrammeTabs programmes={programmes} /> : PENDING}
          </section>
        )}

        {has["bos"] && (
          <section id="bos" className={sectionClass("bos")}>
            <h2>BOS</h2>
            {bosMembers.length || bosMeta.length ? (
              <>
                <h3>Board of Studies Composition</h3>
                {bosMeta.length > 0 && (
                  <p>
                    {bosMeta.map(([label, value], i) => (
                      <span key={label}>
                        {i > 0 && <br />}
                        <strong>{label}:</strong> {value}
                      </span>
                    ))}
                  </p>
                )}
                {bosMembers.length > 0 && (
                  <div className="tjs-dept-table-wrap">
                    <table className="tjs-dept-table">
                      <thead>
                        <tr>
                          <th>Position in Board of Studies</th>
                          <th>Name of the Members</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bosMembers.map((group, g) =>
                          group.members.map((m, i) => (
                            <tr key={`${g}-${i}`}>
                              {i === 0 && <td rowSpan={group.members.length}>{group.position}</td>}
                              <td>
                                <strong>{m.name}</strong>
                                {m.details && (
                                  <>
                                    <br />
                                    {m.details}
                                  </>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["curriculum"] && (
          <section id="curriculum" className={sectionClass("curriculum")}>
            <h2>Regulation &amp; Curriculum</h2>
            <LinkList items={docLinks(dept.curriculum_documents)} />
          </section>
        )}

        {has["mou"] && (
          <section id="mou" className={sectionClass("mou")}>
            <h2>MOU&apos;s</h2>
            {dept.mou_intro && <Html html={dept.mou_intro} />}
            {mous.length ? <MouTabsViewer items={mous} /> : !dept.mou_intro && PENDING}
          </section>
        )}

        {has["consultancy"] && (
          <section id="consultancy" className={sectionClass("consultancy")}>
            <h2>Area of Consultancy</h2>
            <Consultancy rows={dept.consultancy} />
          </section>
        )}

        {has["industry-visits"] && (
          <section id="industry-visits" className={sectionClass("industry-visits")}>
            <h2>Industry Visits</h2>
            <YearList rows={dept.industry_visits} title="Industry Visits" />
          </section>
        )}

        {has["internships"] && (
          <section id="internships" className={sectionClass("internships")}>
            <h2>Internship</h2>
            {internships.length ? (
              <>
                <div className="tjs-dept-table-wrap">
                  <table className="tjs-dept-table">
                    <thead>
                      <tr>
                        <th>Organisation</th>
                        <th>Duration</th>
                        <th>Students</th>
                      </tr>
                    </thead>
                    <tbody>
                      {internships.map((row, i) => (
                        <tr key={row.organisation + i}>
                          <td>{row.organisation}</td>
                          <td>{dateRange(row.start_date, row.end_date) || row.duration}</td>
                          <td className="tjs-dept-intern-students">{row.students}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {internships
                  .filter((row) => list(row.photos).length)
                  .map((row, i) => (
                    <div className="tjs-dept-intern-photos" key={row.organisation + i}>
                      <h4 className="tjs-dept-intern-org">{row.organisation}</h4>
                      <div className="tjs-dept-event-imgs">
                        {photos(row.photos, row.organisation).map((img) => (
                          <ZoomableImage key={img.src} src={img.src} alt={img.alt} />
                        ))}
                      </div>
                    </div>
                  ))}
              </>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["publication"] && (
          <section id="publication" className={sectionClass("publication")}>
            <h2>Publication</h2>
            {publications.length ? <PublicationYearTabs publications={publications} /> : PENDING}
          </section>
        )}

        {has["patent"] && (
          <section id="patent" className={sectionClass("patent")}>
            <h2>Patent</h2>
            {patents.length ? <PatentYearTabs groups={patentGroups} hasStatus={patentHasStatus} /> : PENDING}
          </section>
        )}

        {has["books-chapters"] && (
          <section id="books-chapters" className={sectionClass("books-chapters")}>
            <h2>Books &amp; Chapters</h2>
            {books.length ? <BookYearTabs groups={bookGroups} /> : PENDING}
          </section>
        )}

        {has["facilities"] && (
          <section id="facilities" className={sectionClass("facilities")}>
            <h2>Department Laboratories</h2>
            {labs.length ? <LabAccordion items={labs} /> : PENDING}
          </section>
        )}

        {has["conferences"] && (
          <section id="conferences" className={sectionClass("conferences")}>
            <h2>Conference</h2>
            <Slider rows={dept.conferences} category="Conference" />
          </section>
        )}

        {has["fdp-workshop"] && (
          <section id="fdp-workshop" className={sectionClass("fdp-workshop")}>
            <h2>Guest Lecturer, FDP &amp; Workshop</h2>
            {fdpSlides.length ? <EventSlider items={fdpSlides} /> : PENDING}
          </section>
        )}

        {has["value-added-course"] && (
          <section id="value-added-course" className={sectionClass("value-added-course")}>
            <h2>Value Added Course</h2>
            {courses.length
              ? courses.map((c, i) => {
                  const details = [
                    ["Organized By", c.organised_by],
                    ["In Association With", c.association],
                    ["Participants", c.participants],
                    ["Date", dateRange(c.start_date, c.end_date)],
                    ["Time", c.timing],
                  ].filter(([, value]) => value);
                  const trainers = lines(c.trainers);
                  const images = photos(c.photos, c.title);
                  return (
                    <div className="tjs-dept-media-row tjs-vac-row" key={c.title + i}>
                      <div className="tjs-dept-media-row-text">
                        <h3>{c.title}</h3>
                        {paragraphs(c.description).map((p, j) => (
                          <p key={j}>{p}</p>
                        ))}

                        {(details.length > 0 || trainers.length > 0) && (
                          <div className="tjs-dept-card">
                            <h3>Course Details</h3>
                            <ul>
                              {details.map(([label, value]) => (
                                <li key={label}>
                                  <strong>{label}:</strong> {value}
                                </li>
                              ))}
                              {trainers.length > 0 && (
                                <li>
                                  <strong>Speakers/Trainers:</strong>
                                  <ul className="tjs-dept-person-list">
                                    {trainers.map((t) => (
                                      <li key={t}>{t}</li>
                                    ))}
                                  </ul>
                                </li>
                              )}
                            </ul>
                          </div>
                        )}
                      </div>

                      {images.length > 0 && (
                        <div className="tjs-dept-media-row-img">
                          <DeptPhotoSlider images={images} />
                        </div>
                      )}
                    </div>
                  );
                })
              : PENDING}
          </section>
        )}

        {has["symposium"] && (
          <section id="symposium" className={sectionClass("symposium")}>
            <h2>Symposium</h2>
            <YearList rows={dept.symposiums} title="Symposium" />
          </section>
        )}

        {has["seminars"] && (
          <section id="seminars" className={sectionClass("seminars")}>
            <h2>Seminars &amp; Activities</h2>
            <YearList rows={dept.seminars} title="Seminars & Activities" />
          </section>
        )}

        {has["recruiters"] && (
          <section id="recruiters" className={sectionClass("recruiters")}>
            <h2>Major Recruiters</h2>
            {recruiters.length ? (
              <div className="tjs-dept-photo-grid">
                {recruiters.map((r, i) => (
                  <img loading="lazy" key={r.name + i} src={r.logo.url} alt={r.name} title={r.name} className="tjs-dept-logo-real" />
                ))}
              </div>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["placed-students"] && (
          <section id="placed-students" className={sectionClass("placed-students")}>
            <h2>Placed Students</h2>
            {placed.length ? <PeopleCarousel items={placed} /> : PENDING}
          </section>
        )}

        {has["faculty-achievements"] && (
          <section id="faculty-achievements" className={sectionClass("faculty-achievements")}>
            <h2>Faculty Achievements</h2>
            <Slider rows={dept.faculty_achievements} category="Faculty Achievement" />
          </section>
        )}

        {has["students-achievements"] && (
          <section id="students-achievements" className={sectionClass("students-achievements")}>
            <h2>Students Achievements</h2>
            <StudentAchievements cards={dept.student_achievement_cards} documents={dept.student_achievements} />
          </section>
        )}

        {has["co-curricular"] && (
          <section id="co-curricular" className={sectionClass("co-curricular")}>
            <h2>Co-Curricular</h2>
            <Slider rows={dept.co_curricular} category="Co-Curricular" />
          </section>
        )}

        {has["extra-curricular"] && (
          <section id="extra-curricular" className={sectionClass("extra-curricular")}>
            <h2>Extra-Curricular</h2>
            <Slider rows={dept.extra_curricular} category="Extra-Curricular" />
          </section>
        )}

        {has["gallery"] && (
          <section id="gallery" className={sectionClass("gallery")}>
            <h2>Gallery</h2>
            {gallery.length ? (
              <ZoomableGrid photos={gallery.map((img) => ({ url: img.src, alt: img.alt }))} fallbackAlt={dept.title} />
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["alumni"] && (
          <section id="alumni" className={sectionClass("alumni")}>
            <h2>Alumni Interactions</h2>
            <YearList rows={dept.alumni_interactions} title="Alumni Interactions" />
          </section>
        )}

        {has["distinguished-alumni"] && (
          <section id="distinguished-alumni" className={sectionClass("distinguished-alumni")}>
            <h2>Distinguished Alumni</h2>
            {distinguished.length ? (
              <div className="tjs-dept-table-wrap">
                <table className="tjs-dept-table">
                  <thead>
                    <tr>
                      <th>Alumni Name</th>
                      <th>Designation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {distinguished.map((a, i) => (
                      <tr key={a.name + i}>
                        <td>{a.batch ? `${a.name} (${a.batch})` : a.name}</td>
                        <td>{a.designation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              PENDING
            )}
          </section>
        )}

        {has["entrepreneurship"] && (
          <section id="entrepreneurship" className={sectionClass("entrepreneurship")}>
            <h2>Entrepreneurship</h2>
            <Slider rows={dept.entrepreneurs} category="Entrepreneurship" />
          </section>
        )}
      </div>
    </>
  );
}
