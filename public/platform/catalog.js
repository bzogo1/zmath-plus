/* Course catalog shared by the student dashboard and the site chrome. */
(function () {
  'use strict';

  function u(id, name) { return { id: id, name: name }; }

  var courses = [
    {
      id: 'algebra-1', title: 'Z-Algebra 1', short: 'Algebra 1', subject: 'Math',
      color: '#1d4e89', level: 'High school', practice: true,
      blurb: 'Equations, inequalities, lines, systems, exponents, radicals, polynomials, factoring and quadratics.',
      units: [
        u('u0', 'Algebra Basics'), u('u1', 'One-Step Equations'), u('u2', 'Two-Step Equations'),
        u('u3', 'Multi-Step Equations'), u('u4', 'Literal Equations & Science Formulas'),
        u('u5', 'Linear Inequalities'), u('u6', 'Exponents & Scientific Notation'),
        u('u7', 'Radicals & Square Roots'), u('u8', 'Polynomials'), u('u9', 'Factoring'),
        u('u10', 'Quadratic Equations'), u('review', 'Final Review'),
      ],
    },
    {
      id: 'geometry', title: 'Z-Geometry', short: 'Geometry', subject: 'Math',
      color: '#1d4e89', level: 'High school', practice: true,
      blurb: 'Proof, transformations, congruent and similar triangles, right-triangle trig, circles, area and volume.',
      units: [
        u('u1', 'Foundations of Geometry'), u('u2', 'Reasoning and Proof'),
        u('u3', 'Parallel and Perpendicular Lines'), u('u4', 'Transformations and Symmetry'),
        u('u5', 'Triangles and Congruence'), u('u6', 'Relationships in Triangles'),
        u('u7', 'Polygons and Quadrilaterals'), u('u8', 'Similarity'),
        u('u9', 'Right Triangles and Trigonometry'), u('u10', 'Circles'),
        u('u11', 'Area, Surface Area and Volume'), u('review', 'EOC Review'),
      ],
    },
    {
      id: 'algebra-2', title: 'Z-Algebra 2', short: 'Algebra 2', subject: 'Math',
      color: '#1d4e89', level: 'Honors', practice: true,
      blurb: 'Functions, polynomials, rationals, logs, sequences, matrices, induction, trig and SAT statistics.',
      units: [
        u('unit-1', 'Linear Equations & Functions'), u('unit-2', 'Polynomials & Quadratics'),
        u('unit-3', 'Quadratic Functions'), u('unit-13', 'Matrices'),
        u('unit-4', 'Polynomial Functions'), u('unit-5', 'Rational Functions'),
        u('unit-6', 'Radicals & Inverses'), u('unit-7', 'Exponentials & Logs'),
        u('unit-8', 'Sequences & Series'), u('unit-14', 'Mathematical Induction'),
        u('unit-9', 'Trigonometry'), u('unit-10', 'Counting & Probability'),
        u('unit-12', 'Statistics for the SAT'), u('unit-11', 'Conic Sections'),
      ],
    },
    {
      id: 'ap-precalculus', title: 'Z-AP Precalculus', short: 'AP Precalculus', subject: 'Math',
      color: '#1d4e89', level: 'AP', practice: true,
      blurb: 'Polynomial, rational, exponential, logarithmic, trig and polar functions, plus vectors and matrices.',
      units: [
        u('u1', 'Polynomial and Rational Functions'), u('u2', 'Exponential and Logarithmic Functions'),
        u('u3', 'Trigonometric and Polar Functions'), u('u4', 'Parameters, Vectors and Matrices'),
        u('review', 'AP Exam Review'),
      ],
    },
    {
      id: 'ap-calculus-ab', title: 'Z-AP Calculus AB', short: 'Calculus AB', subject: 'Math',
      color: '#1d4e89', level: 'AP', practice: true,
      blurb: 'Limits, derivatives, integrals and their applications, with exam review and FRQ practice.',
      units: [
        u('u1', 'Limits and Continuity'), u('u2', 'Differentiation Fundamentals'),
        u('u3', 'Composite, Implicit and Inverse Functions'), u('u4', 'Contextual Applications'),
        u('u5', 'Analytical Applications'), u('u6', 'Integration and Accumulation'),
        u('u7', 'Differential Equations'), u('u8', 'Applications of Integration'),
        u('u9', 'Parametric, Polar and Vector Functions'), u('u10', 'Infinite Sequences and Series'),
        u('review', 'AP Exam Review'),
      ],
    },
    {
      id: 'ap-calculus-bc', title: 'Z-AP Calculus BC', short: 'Calculus BC', subject: 'Math',
      color: '#1d4e89', level: 'AP', practice: false,
      blurb: 'Everything in AB plus advanced integration, parametric and polar curves, and infinite series.',
      units: [
        u('u1', 'Limits and Continuity'), u('u2', 'Differentiation Fundamentals'),
        u('u3', 'Composite, Implicit and Inverse Functions'), u('u4', 'Contextual Applications'),
        u('u5', 'Analytical Applications'), u('u6', 'Integration and Accumulation'),
        u('u7', 'Differential Equations'), u('u8', 'Applications of Integration'),
        u('u9', 'Parametric, Polar and Vector Functions'), u('u10', 'Infinite Sequences and Series'),
        u('review', 'AP Exam Review'),
      ],
    },
    {
      id: 'trigonometry', title: 'Z-Trigonometry', short: 'Trigonometry', subject: 'Math',
      color: '#6a3d9a', level: 'College', practice: true,
      blurb: 'The unit circle, trig graphs, identities, equations, laws of sines and cosines, vectors and polar form.',
      units: [
        u('u1', 'Angles and Radian Measure'), u('u2', 'Right Triangle Trigonometry'),
        u('u3', 'The Unit Circle'), u('u4', 'Graphs of Trig Functions'),
        u('u5', 'Inverse Trig Functions'), u('u6', 'Trigonometric Identities'),
        u('u7', 'Trigonometric Equations'), u('u8', 'Law of Sines and Cosines'),
        u('u9', 'Vectors'), u('u10', 'Polar Coordinates'),
        u('u11', 'Complex Numbers in Polar Form'), u('review', 'Final Review'),
      ],
    },
    {
      id: 'linear-algebra', title: 'Z-Linear Algebra', short: 'Linear Algebra', subject: 'Math',
      color: '#6a3d9a', level: 'College', practice: false,
      blurb: 'Linear systems, matrix algebra, determinants, vector spaces, transformations and eigenvalues.',
      units: [
        u('u1', 'Linear Systems and Gaussian Elimination'), u('u2', 'Matrix Algebra and Inverses'),
        u('u3', 'Determinants'), u('u4', 'Vector Spaces, Span and Independence'),
        u('u5', 'Linear Transformations'), u('u6', 'Eigenvalues and Diagonalization'),
        u('u7', 'Orthogonality and Least Squares'), u('review', 'Final Review'),
      ],
    },
    {
      id: 'discrete-math', title: 'Z-Discrete Math', short: 'Discrete Math', subject: 'Math',
      color: '#6a3d9a', level: 'College', practice: true,
      blurb: 'Logic, proof, sets, counting, number theory, recurrences and graph theory.',
      units: [
        u('u1', 'Propositional and Predicate Logic'), u('u2', 'Proof Techniques and Induction'),
        u('u3', 'Sets, Functions and Relations'), u('u4', 'Counting and Combinatorics'),
        u('u5', 'Number Theory and Modular Arithmetic'), u('u6', 'Recurrence Relations'),
        u('u7', 'Graph Theory and Trees'), u('review', 'Final Review'),
      ],
    },
    {
      id: 'multivariable-calculus', title: 'Z-Multivariable Calculus', short: 'Multivariable Calculus', subject: 'Math',
      color: '#6a3d9a', level: 'College', practice: false,
      blurb: 'Vectors in space, partial derivatives, multiple integrals and vector calculus.',
      units: [
        u('u1', 'Vectors and the Geometry of Space'), u('u2', 'Vector Functions and Space Curves'),
        u('u3', 'Partial Derivatives'), u('u4', 'Optimization in Several Variables'),
        u('u5', 'Multiple Integrals'), u('u6', 'Vector Calculus'), u('review', 'Final Review'),
      ],
    },
    {
      id: 'pde', title: 'Z-Partial Differential Equations', short: 'PDEs', subject: 'Math',
      color: '#6a3d9a', level: 'College', practice: false,
      blurb: 'Heat, wave and Laplace equations, separation of variables and Fourier series.',
      units: [
        u('u1', 'Introduction and Classification'), u('u2', 'First-Order PDEs and Characteristics'),
        u('u3', 'Fourier Series'), u('u4', 'The Heat Equation'),
        u('u5', 'The Wave Equation'), u('u6', "Laplace's Equation"), u('review', 'Final Review'),
      ],
    },
    {
      id: 'ap-statistics', title: 'Z-AP Statistics', short: 'AP Statistics', subject: 'Math',
      color: '#0f7c7a', level: 'AP', practice: true,
      blurb: 'All nine units, the Method Finder, released FRQs, distributions, inference and calculator guides.',
      units: [
        u('unit-1', 'Exploring One-Variable Data'), u('unit-2', 'Exploring Two-Variable Data'),
        u('unit-3', 'Collecting Data'), u('unit-4', 'Probability and Random Variables'),
        u('unit-5', 'Sampling Distributions'), u('unit-6', 'Inference for Proportions'),
        u('unit-7', 'Inference for Means'), u('unit-8', 'Inference for Chi-Square'),
        u('unit-9', 'Inference for Slopes'),
      ],
    },
    {
      id: 'ap-physics-1', title: 'Z-Physics 1', short: 'Physics 1', subject: 'Science',
      color: '#c2571a', level: 'AP', practice: true,
      blurb: 'Kinematics, forces, energy, momentum, rotation, oscillations and fluids. Units 1–8.',
      units: [
        u('u1', 'Kinematics'), u('u2', 'Force and Translational Dynamics'),
        u('u3', 'Work, Energy and Power'), u('u4', 'Linear Momentum'),
        u('u5', 'Torque and Rotational Dynamics'), u('u6', 'Rotating Systems'),
        u('u7', 'Oscillations'), u('u8', 'Fluids'),
      ],
    },
    {
      id: 'ap-physics-c-mechanics', title: 'Z-Physics C: Mechanics', short: 'Physics C: Mechanics', subject: 'Science',
      color: '#3d4fb5', level: 'AP', practice: true,
      blurb: 'Mechanics with calculus: kinematics, dynamics, energy, momentum, rotation and oscillations.',
      units: [
        u('u1', 'Kinematics'), u('u2', 'Force and Translational Dynamics'),
        u('u3', 'Work, Energy and Power'), u('u4', 'Linear Momentum'),
        u('u5', 'Torque and Rotational Dynamics'), u('u6', 'Rotating Systems'),
        u('u7', 'Oscillations'),
      ],
    },
    {
      id: 'ap-computer-science-a', title: 'Z-AP Computer Science A', short: 'AP CS A', subject: 'Computer Science',
      color: '#6b3fa0', level: 'AP', practice: true,
      blurb: 'Java objects and methods, selection and iteration, class creation, data collections and FRQs.',
      units: [
        u('unit-1', 'Using Objects and Methods'), u('unit-2', 'Selection and Iteration'),
        u('unit-3', 'Class Creation'), u('unit-4', 'Data Collections'),
        u('frq', 'FRQ Toolkit'), u('practice', 'Code Tracing Practice'),
      ],
    },
  ];

  var byId = {};
  courses.forEach(function (course) { byId[course.id] = course; });

  window.ZM_CATALOG = {
    courses: courses,
    byId: byId,
    subjects: ['Math', 'Science', 'Computer Science'],
    get: function (id) { return byId[id] || null; },
    unit: function (courseId, unitId) {
      var course = byId[courseId];
      if (!course) return null;
      return course.units.find(function (unit) { return unit.id === unitId; }) || null;
    },
    unitLabel: function (course, unitId) {
      if (!course || !unitId) return '';
      var unit = course.units.find(function (u) { return u.id === unitId; });
      if (!unit) return '';
      var match = /^u(\d+)$/.exec(unitId) || /^unit-(\d+)$/.exec(unitId);
      if (match) return 'Unit ' + match[1] + ' · ' + unit.name;
      return unit.name;
    },
  };
})();
