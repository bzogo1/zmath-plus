/* Lazy lesson-content registry for the student dashboard.
   Each course's real unit notes live in /dashboard/curriculum/<course>.js and
   are only fetched when a course or lesson is opened. Public API: window.ZM_CURRICULUM */
(function () {
  'use strict';

  var courses = {};
  var pending = {};

  function add(courseId, data) {
    if (!courseId || !data) return;
    courses[courseId] = data;
  }

  function get(courseId) {
    return courses[courseId] || null;
  }

  function has(courseId) {
    return !!courses[courseId];
  }

  function load(courseId) {
    if (!courseId) return Promise.resolve(null);
    if (courses[courseId]) return Promise.resolve(courses[courseId]);
    if (pending[courseId]) return pending[courseId];
    pending[courseId] = new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = '/dashboard/curriculum/' + encodeURIComponent(courseId) + '.js';
      script.async = true;
      script.onload = function () { resolve(courses[courseId] || null); };
      script.onerror = function () { pending[courseId] = null; resolve(null); };
      document.head.appendChild(script);
    });
    return pending[courseId];
  }

  function unit(courseId, unitId) {
    var data = courses[courseId];
    if (!data || !Array.isArray(data.units)) return null;
    return data.units.filter(function (entry) { return entry.id === unitId; })[0] || null;
  }

  window.ZM_CURRICULUM = {
    courses: courses,
    add: add,
    get: get,
    has: has,
    load: load,
    unit: unit,
  };
})();
