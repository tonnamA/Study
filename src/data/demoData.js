export function getInitialDemoData() {
  const courses = [
    {
      id: 'course_cs301',
      name: 'CS301: Software Architecture & Distributed Systems',
      section: 'Section 1 (1/2026)',
      courseState: 'ACTIVE',
      colorId: '9',
      shortCode: 'CS301',
      alternateLink: 'https://classroom.google.com/c/cs301'
    },
    {
      id: 'course_ds204',
      name: 'DS204: Statistical Machine Learning',
      section: 'Section 2 (Lab)',
      courseState: 'ACTIVE',
      colorId: '2',
      shortCode: 'DS204',
      alternateLink: 'https://classroom.google.com/c/ds204'
    },
    {
      id: 'course_se402',
      name: 'SE402: Cloud Native & Microservices Security',
      section: 'Section 1',
      courseState: 'ACTIVE',
      colorId: '6',
      shortCode: 'SE402',
      alternateLink: 'https://classroom.google.com/c/se402'
    },
    {
      id: 'course_ge108',
      name: 'GE108: Technical Communication & Research Writing',
      section: 'Group B',
      courseState: 'ACTIVE',
      colorId: '3',
      shortCode: 'GE108',
      alternateLink: 'https://classroom.google.com/c/ge108'
    }
  ];

  const topics = [
    { courseId: 'course_cs301', topicId: 'top_cs1', name: 'Module 1: Event-Driven & Message Brokers (Midterm Focus)' },
    { courseId: 'course_cs301', topicId: 'top_cs2', name: 'Module 2: Consensus, Raft & Distributed Transactions' },
    { courseId: 'course_ds204', topicId: 'top_ds1', name: 'Unit 1: Regularization, Ridge/Lasso & Bias-Variance' },
    { courseId: 'course_ds204', topicId: 'top_ds2', name: 'Unit 2: Support Vector Machines & Kernel Trick' },
    { courseId: 'course_se402', topicId: 'top_se1', name: 'Week 1-4: OAuth 2.0, OIDC & Zero-Trust API Gateway' },
    { courseId: 'course_ge108', topicId: 'top_ge1', name: 'Part 1: Academic Literature Review & IEEE Citation' }
  ];

  const courseWork = [
    {
      id: 'cw_101',
      courseId: 'course_cs301',
      topicId: 'top_cs1',
      title: 'Design Document: Kafka Order Processing & Saga Pattern',
      description: 'เขียน Sequence Diagram และวิเคราะห์การจัดการ Compensating Transaction เมื่อบริการตัดสต็อกล้มเหลว ส่งเป็นไฟล์ PDF พร้อมแนบลิงก์ GitHub',
      workType: 'ASSIGNMENT',
      maxPoints: 25,
      dueDate: { year: 2026, month: 11, day: 22 },
      dueTime: { hours: 23, minutes: 59 },
      alternateLink: 'https://classroom.google.com/c/cs301/a/cw_101',
      submission: { state: 'CREATED', late: false },
      materials: [
        { type: 'PDF_SLIDE', title: 'Saga_Pattern_Assignment_Spec.pdf', url: 'https://drive.google.com/file/d/saga_spec/view' }
      ]
    },
    {
      id: 'cw_102',
      courseId: 'course_ds204',
      topicId: 'top_ds1',
      title: 'Jupyter Lab 3: Cross-Validation & Hyperparameter Tuning',
      description: 'รันการทดลองเปรียบเทียบ Ridge, Lasso และ ElasticNet บนชุดข้อมูล Housing พร้อมสรุปกราฟ RMSE',
      workType: 'ASSIGNMENT',
      maxPoints: 15,
      dueDate: { year: 2026, month: 11, day: 18 },
      dueTime: { hours: 17, minutes: 0 },
      alternateLink: 'https://classroom.google.com/c/ds204/a/cw_102',
      submission: { state: 'NEW', late: false },
      materials: [
        { type: 'LINK_DOC', title: 'Colab Starter Notebook (Lab 3)', url: 'https://colab.research.google.com/' }
      ]
    },
    {
      id: 'cw_103',
      courseId: 'course_se402',
      topicId: 'top_se1',
      title: 'Security Audit Quiz: OAuth 2.0 PKCE & Token Leakage',
      description: 'แบบทดสอบวิเคราะห์ช่องโหว่การเก็บ Access Token และการใช้ extendedProperties ร่วมกับ Google APIs',
      workType: 'SHORT_ANSWER_QUESTION',
      maxPoints: 10,
      dueDate: { year: 2026, month: 11, day: 16 },
      dueTime: { hours: 23, minutes: 59 },
      alternateLink: 'https://classroom.google.com/c/se402/a/cw_103',
      submission: { state: 'NEW', late: false },
      materials: []
    },
    {
      id: 'cw_104',
      courseId: 'course_cs301',
      topicId: 'top_cs2',
      title: 'Term Project Proposal: High-Availability Cluster Architecture',
      description: 'งานกลุ่มเสนอหัวข้อโปรเจกต์ปลายภาค (อาจารย์ไม่ได้ระบุวันส่งในระบบ ให้ตั้งเดดไลน์ส่วนตัวใน Workspace)',
      workType: 'ASSIGNMENT',
      maxPoints: 30,
      dueDate: null,
      dueTime: null,
      alternateLink: 'https://classroom.google.com/c/cs301/a/cw_104',
      submission: { state: 'NEW', late: false },
      materials: [
        { type: 'PDF_SLIDE', title: 'Term_Project_Rubric_2026.pdf', url: 'https://drive.google.com/file/d/rubric_2026/view' }
      ]
    },
    {
      id: 'cw_105',
      courseId: 'course_ge108',
      topicId: 'top_ge1',
      title: 'Draft 1: Executive Summary & Annotated Bibliography',
      description: 'ส่งโครงร่างบทคัดย่อและรายการอ้างอิงอย่างน้อย 8 บทความวิจัย',
      workType: 'ASSIGNMENT',
      maxPoints: 10,
      dueDate: { year: 2026, month: 11, day: 5 },
      dueTime: { hours: 16, minutes: 30 },
      alternateLink: 'https://classroom.google.com/c/ge108/a/cw_105',
      submission: { state: 'CREATED', late: true },
      materials: []
    },
    {
      id: 'cw_106',
      courseId: 'course_ds204',
      topicId: 'top_ds2',
      title: 'Problem Set 2: Dual Formulation & KKT Conditions',
      description: 'พิสูจน์สมการ Dual Lagrangian สำหรับ Soft-Margin SVM และส่งไฟล์สแกนวิธีทำ',
      workType: 'ASSIGNMENT',
      maxPoints: 20,
      dueDate: { year: 2026, month: 11, day: 15 },
      dueTime: { hours: 23, minutes: 59 },
      alternateLink: 'https://classroom.google.com/c/ds204/a/cw_106',
      submission: { state: 'TURNED_IN', late: false },
      materials: []
    }
  ];

  const courseWorkMaterials = [
    {
      id: 'mat_201',
      courseId: 'course_cs301',
      topicId: 'top_cs1',
      title: 'Lecture 04 Slides: Event Sourcing, Outbox Pattern & Kafka Partitions',
      matType: 'PDF_SLIDE',
      postedDate: '2026-10-28',
      url: 'https://drive.google.com/file/d/cs301_lec04/view',
      examTip: 'ออกสอบข้อเขียนพาร์ทวิเคราะห์ Consumer Group Rebalance'
    },
    {
      id: 'mat_202',
      courseId: 'course_cs301',
      topicId: 'top_cs1',
      title: 'บันทึกวิดีโอสอน: เจาะลึกการออกแบบ Saga Choreography vs Orchestration (1 ชม. 15 นาที)',
      matType: 'VIDEO',
      postedDate: '2026-10-30',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      examTip: 'นาทีที่ 42:10 อาจารย์สรุปตารางเปรียบเทียบข้อดี-ข้อเสียที่จะออกสอบ'
    },
    {
      id: 'mat_203',
      courseId: 'course_cs301',
      topicId: 'top_cs2',
      title: 'Lecture 05 Slides: Raft Consensus Algorithm & Leader Election',
      matType: 'PDF_SLIDE',
      postedDate: '2026-11-02',
      url: 'https://drive.google.com/file/d/cs301_lec05/view',
      examTip: 'ทบทวนกรณี Split Vote และ Log Replication'
    },
    {
      id: 'mat_204',
      courseId: 'course_cs301',
      topicId: 'top_cs2',
      title: 'Interactive Raft Visualization & Simulator',
      matType: 'LINK_DOC',
      postedDate: '2026-11-03',
      url: 'https://thesecretlivesofdata.com/raft/',
      examTip: 'สื่อจำลองการทำงานของโหนดเมื่อเกิด Network Partition'
    },
    {
      id: 'mat_205',
      courseId: 'course_ds204',
      topicId: 'top_ds1',
      title: 'สรุปสูตรสำคัญ Midterm: Bias-Variance Decomposition & L1/L2 Geometry',
      matType: 'PDF_SLIDE',
      postedDate: '2026-10-25',
      url: 'https://drive.google.com/file/d/ds204_cheatsheet1/view',
      examTip: 'ทำไม L1 (Lasso) ถึงทำให้เกิด Sparsity (รูปสี่เหลี่ยมขนมเปียกปูนชนเส้นชั้นความสูง)'
    },
    {
      id: 'mat_206',
      courseId: 'course_ds204',
      topicId: 'top_ds2',
      title: 'วิดีโอติวก่อนสอบ: วิธีคำนวณ Margin และเลือก Kernel (RBF vs Polynomial)',
      matType: 'VIDEO',
      postedDate: '2026-11-01',
      url: 'https://www.youtube.com/watch?v=efR1C6CvhmE',
      examTip: 'เน้นการตั้งสมการ Lagrange Multiplier'
    },
    {
      id: 'mat_207',
      courseId: 'course_se402',
      topicId: 'top_se1',
      title: 'Slide Deck: OAuth 2.0 Implicit vs Authorization Code with PKCE',
      matType: 'PDF_SLIDE',
      postedDate: '2026-10-29',
      url: 'https://drive.google.com/file/d/se402_oauth_slides/view',
      examTip: 'เปรียบเทียบ Flow ของ SPA และการตรวจสอบ JWT Signature (JWKS)'
    },
    {
      id: 'mat_208',
      courseId: 'course_ge108',
      topicId: 'top_ge1',
      title: 'คู่มือการเขียน Synthesis Matrix และตัวอย่าง IEEE Citation Template',
      matType: 'LINK_DOC',
      postedDate: '2026-10-20',
      url: 'https://ieeeauthorcenter.ieee.org/',
      examTip: 'ใช้ตรวจรูปแบบ Reference ก่อนส่ง Draft'
    }
  ];

  return { courses, topics, courseWork, courseWorkMaterials };
}
