/* Practice question generators for the Z-Math dashboard.
   Every question is generated fresh from a template, with a worked solution.
   Each generator returns: { prompt, type: 'num' | 'mc', answer, choices?, tol?, explain } */
(function () {
  'use strict';

  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };
  var shuffle = function (list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  };
  var N = function (x) {
    if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
    return String(Math.round(x * 1000) / 1000);
  };
  var sup = function (base, exp) { return base + '<sup>' + exp + '</sup>'; };
  var gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; };
  var frac = function (a, b) { var g = gcd(a, b); a /= g; b /= g; return b === 1 ? N(a) : a + '/' + b; };
  var coef = function (c, v) {
    if (c === 0) return '';
    var sign = c < 0 ? '-' : '';
    var mag = Math.abs(c);
    if (mag === 1) return sign + v;
    return sign + mag + v;
  };
  var plus = function (c, v) {
    if (!c) return '';
    return (c < 0 ? ' - ' : ' + ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + v;
  };

  function num(prompt, answer, explain, tol) {
    return { type: 'num', prompt: prompt, answer: N(answer), tol: tol || 0, explain: explain };
  }

  function mc(prompt, answer, wrong, explain) {
    var choices = [String(answer)];
    wrong.forEach(function (w) {
      var text = String(w);
      if (text !== 'undefined' && text !== 'NaN' && choices.indexOf(text) === -1) choices.push(text);
    });
    var filler = ['None of these', 'Cannot be determined', 'Not enough information'];
    for (var i = 0; i < filler.length && choices.length < 4; i++) {
      if (choices.indexOf(filler[i]) === -1) choices.push(filler[i]);
    }
    choices = shuffle(choices.slice(0, 4));
    return { type: 'mc', prompt: prompt, answer: String(answer), choices: choices, explain: explain };
  }

  var BANK = {};

  /* ---------------- Algebra 1 ---------------- */
  BANK['algebra-1'] = [
    {
      id: 'a1-one-step', unit: 'u1', topic: 'One-step equations',
      make: function () {
        if (Math.random() < 0.5) {
          var x = R(-12, 12), b = R(-15, 15);
          if (b === 0) b = 6;
          return num(
            'Solve for <i>x</i>: &nbsp;x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ' = ' + (x + b),
            x,
            (b < 0 ? 'Add ' + Math.abs(b) : 'Subtract ' + b) + ' on both sides: x = ' + x + '.'
          );
        }
        var a = R(2, 9), y = R(-9, 9);
        return num(
          'Solve for <i>x</i>: &nbsp;' + a + 'x = ' + (a * y),
          y,
          'Divide both sides by ' + a + ': x = ' + y + '.'
        );
      },
    },
    {
      id: 'a1-literal', unit: 'u4', topic: 'Literal equations',
      make: function () {
        var l = R(3, 12), w = R(2, 10), p = 2 * (l + w);
        return num(
          'A rectangle has perimeter ' + p + ' m and length ' + l + ' m. Use P = 2l + 2w to find the width in meters.',
          w,
          'P = 2l + 2w, so 2w = ' + p + ' - 2(' + l + ') = ' + (p - 2 * l) + '. Divide by 2: w = ' + w + ' m.'
        );
      },
    },
    {
      id: 'a1-two-step', unit: 'u2', topic: 'Two-step equations',
      make: function () {
        var a = R(2, 9), x = R(-9, 9), b = R(2, 12) * (Math.random() < 0.5 ? -1 : 1);
        var c = a * x + b;
        return num(
          'Solve for <i>x</i>: &nbsp;' + a + 'x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ' = ' + c,
          x,
          'Subtract ' + b + ' from both sides: ' + a + 'x = ' + (c - b) + '. Divide by ' + a + ': x = ' + x + '.'
        );
      },
    },
    {
      id: 'a1-distribute', unit: 'u3', topic: 'Multi-step equations',
      make: function () {
        var a = R(2, 6), x = R(-8, 8), b = R(2, 9) * (Math.random() < 0.5 ? -1 : 1);
        var c = a * (x + b);
        return num(
          'Solve for <i>x</i>: &nbsp;' + a + '(x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ') = ' + c,
          x,
          'Divide both sides by ' + a + ': x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ' = ' + (c / a) + '. Then ' +
            (b < 0 ? 'add ' + Math.abs(b) : 'subtract ' + b) + ' to get x = ' + x + '.'
        );
      },
    },
    {
      id: 'a1-exponents', unit: 'u6', topic: 'Exponent rules',
      make: function () {
        var a = R(2, 6), b = R(2, 6);
        return num(
          'Simplify and give the exponent: &nbsp;' + sup('x', a) + ' · ' + sup('x', b) + ' = ' + sup('x', '?'),
          a + b,
          'When multiplying powers with the same base, add the exponents: ' + a + ' + ' + b + ' = ' + (a + b) + '.'
        );
      },
    },
    {
      id: 'a1-radical', unit: 'u7', topic: 'Simplifying radicals',
      make: function () {
        var k = R(2, 7), m = pick([2, 3, 5, 6, 7, 10]);
        var n = k * k * m;
        return num(
          'Simplify √' + n + '. Enter the number <b>outside</b> the radical (the coefficient of √' + m + ').',
          k,
          '√' + n + ' = √(' + (k * k) + ' · ' + m + ') = ' + k + '√' + m + '. The outside number is ' + k + '.'
        );
      },
    },
    {
      id: 'a1-quadratic', unit: 'u10', topic: 'Solving quadratics',
      make: function () {
        var p, q;
        do { p = R(-7, 7); q = R(-7, 7); } while (p === q || p === 0 || q === 0);
        var b = -(p + q), c = p * q;
        var smaller = Math.min(p, q);
        var factor = 'x<sup>2</sup>' + plus(b, 'x') + plus(c, '');
        return num(
          'Solve ' + factor + ' = 0. Enter the <b>smaller</b> solution.',
          smaller,
          'Factor: (x ' + (p < 0 ? '+ ' + Math.abs(p) : '- ' + p) + ')(x ' + (q < 0 ? '+ ' + Math.abs(q) : '- ' + q) +
            ') = 0, so x = ' + p + ' or x = ' + q + '. The smaller value is ' + smaller + '.'
        );
      },
    },
    {
      id: 'a1-poly-multiply', unit: 'u8', topic: 'Multiplying binomials',
      make: function () {
        var a = R(-6, 6), b = R(-6, 6);
        if (a === 0) a = 2;
        if (b === 0) b = -3;
        var sum = a + b;
        return num(
          'Expand (x ' + (a < 0 ? '- ' + Math.abs(a) : '+ ' + a) + ')(x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + '). Enter the coefficient of <i>x</i>.',
          sum,
          'The x-terms are ' + a + 'x + ' + b + 'x, so the coefficient is ' + a + ' + ' + b + ' = ' + sum + '.'
        );
      },
    },
    {
      id: 'a1-factor', unit: 'u9', topic: 'Factoring trinomials',
      make: function () {
        var p, q;
        do { p = R(-6, 6); q = R(-6, 6); } while (p === q || p === 0 || q === 0);
        var b = -(p + q), c = p * q;
        var root = function (r) { return r > 0 ? '(x - ' + r + ')' : '(x + ' + Math.abs(r) + ')'; };
        var answer = root(p) + root(q);
        return mc(
          'Factor x<sup>2</sup>' + plus(b, 'x') + plus(c, '') + '.',
          answer,
          [root(-p) + root(-q), root(p) + root(-q), root(-p) + root(q)],
          'Look for two numbers that multiply to ' + c + ' and add to ' + b + ': ' + p + ' and ' + q + '. So the factors are ' + answer + '.'
        );
      },
    },
    {
      id: 'a1-inequality', unit: 'u5', topic: 'Linear inequalities',
      make: function () {
        var a = R(2, 6), k = R(-6, 6), b = R(2, 10) * (Math.random() < 0.5 ? -1 : 1);
        if (k === 0) k = 3;
        var c = a * k + b;
        var answer = 'x ≤ ' + k;
        return mc(
          'Solve for <i>x</i>: &nbsp;' + a + 'x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ' ≤ ' + c,
          answer,
          ['x ≥ ' + k, 'x ≤ ' + (-k), 'x ≥ ' + (-k)],
          'Subtract ' + b + ' from both sides: ' + a + 'x ≤ ' + (c - b) + '. Divide by the positive number ' + a + ' (the inequality keeps its direction): x ≤ ' + k + '.'
        );
      },
    },
    {
      id: 'a1-order', unit: 'u0', topic: 'Order of operations',
      make: function () {
        var a = R(10, 30), b = R(2, 8), c = R(2, 6), d = R(2, 9);
        var answer = a - b * (c - d);
        return num(
          'Evaluate: &nbsp;' + a + ' - ' + b + '(' + c + (d < 0 ? ' + ' + Math.abs(d) : ' - ' + d) + ')',
          answer,
          'Parentheses first: ' + c + ' - ' + d + ' = ' + (c - d) + '. Multiply: ' + b + ' × ' + (c - d) + ' = ' + (b * (c - d)) + '. Then ' + a + ' - ' + (b * (c - d)) + ' = ' + answer + '.'
        );
      },
    },
  ];

  /* ---------------- Geometry ---------------- */
  BANK.geometry = [
    {
      id: 'geo-vertical', unit: 'u2', topic: 'Vertical angles',
      make: function () {
        var a = R(2, 4), b = a + R(1, 2), x0 = R(6, 20), d = R(2, 18);
        var c = (b - a) * x0 + d;
        return num(
          'Two vertical angles measure (' + a + 'x + ' + c + ')° and (' + b + 'x + ' + d + ')°. Find x.',
          x0,
          'Vertical angles are equal: ' + a + 'x + ' + c + ' = ' + b + 'x + ' + d + '. Subtract ' + a + 'x and ' + d + ': ' + (c - d) + ' = ' + (b - a) + 'x, so x = ' + x0 + '.'
        );
      },
    },
    {
      id: 'geo-parallel', unit: 'u3', topic: 'Parallel lines',
      make: function () {
        var a = R(2, 5), x0 = R(8, 30), c = R(5, 25);
        var angle = a * x0 + c;
        return num(
          'Two parallel lines are cut by a transversal. Alternate interior angles measure (' + a + 'x + ' + c + ')° and ' + angle + '°. Find x.',
          x0,
          'Alternate interior angles are equal: ' + a + 'x + ' + c + ' = ' + angle + '. Subtract ' + c + ': ' + (angle - c) + ' = ' + a + 'x, so x = ' + x0 + '.'
        );
      },
    },
    {
      id: 'geo-translation', unit: 'u4', topic: 'Transformations',
      make: function () {
        var x = R(-8, 8), y = R(-8, 8), a = R(-6, 6), b = R(-6, 6);
        return num(
          'The point (' + x + ', ' + y + ') is translated by the rule (x, y) → (x ' + (a < 0 ? '- ' + Math.abs(a) : '+ ' + a) + ', y ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + '). Find the new x-coordinate.',
          x + a,
          'Add the horizontal shift to the x-coordinate: ' + x + ' ' + (a < 0 ? '-' : '+') + ' ' + Math.abs(a) + ' = ' + (x + a) + '.'
        );
      },
    },
    {
      id: 'geo-congruence', unit: 'u5', topic: 'Triangle congruence',
      make: function () {
        return mc(
          'Which set of information is <b>not</b> enough to prove two triangles congruent?',
          'AAA',
          ['SSS', 'SAS', 'ASA'],
          'AAA fixes the shape but not the size, so the triangles can be similar without being congruent. SSS, SAS and ASA are congruence criteria.'
        );
      },
    },
    {
      id: 'geo-exterior', unit: 'u6', topic: 'Exterior angle theorem',
      make: function () {
        var a = R(30, 80), b = R(25, 70);
        return num(
          'Two remote interior angles of a triangle measure ' + a + '° and ' + b + '°. Find the exterior angle at the third vertex.',
          a + b,
          'The exterior angle equals the sum of the two remote interior angles: ' + a + ' + ' + b + ' = ' + (a + b) + '°.'
        );
      },
    },
    {
      id: 'geo-polygon-sum', unit: 'u7', topic: 'Polygon angle sums',
      make: function () {
        var n = R(3, 10);
        return num(
          'Find the sum of the interior angles of a ' + n + '-gon, in degrees.',
          (n - 2) * 180,
          'Interior angle sum = (n - 2) · 180° = (' + n + ' - 2) · 180° = ' + ((n - 2) * 180) + '°.'
        );
      },
    },
    {
      id: 'geo-angles', unit: 'u1', topic: 'Triangle angle sum',
      make: function () {
        var a = R(30, 90), b = R(30, 90);
        var c = 180 - a - b;
        return num(
          'Two angles of a triangle measure ' + a + '° and ' + b + '°. Find the third angle.',
          c,
          'The three angles of a triangle add to 180°: 180 - ' + a + ' - ' + b + ' = ' + c + '°.'
        );
      },
    },
    {
      id: 'geo-pythag', unit: 'u9', topic: 'Pythagorean theorem',
      make: function () {
        var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        var k = R(1, 3), a = t[0] * k, b = t[1] * k, c = t[2] * k;
        return num(
          'A right triangle has legs ' + a + ' and ' + b + '. Find the hypotenuse.',
          c,
          'a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup>: ' + (a * a) + ' + ' + (b * b) + ' = ' + (c * c) + ', so c = ' + c + '.'
        );
      },
    },
    {
      id: 'geo-missing-leg', unit: 'u9', topic: 'Pythagorean theorem',
      make: function () {
        var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        var k = R(1, 2), a = t[0] * k, b = t[1] * k, c = t[2] * k;
        return num(
          'A right triangle has hypotenuse ' + c + ' and one leg ' + a + '. Find the other leg.',
          b,
          'c<sup>2</sup> - a<sup>2</sup> = b<sup>2</sup>: ' + (c * c) + ' - ' + (a * a) + ' = ' + (b * b) + ', so b = ' + b + '.'
        );
      },
    },
    {
      id: 'geo-circle-area', unit: 'u10', topic: 'Area of a circle',
      make: function () {
        var r = R(2, 12);
        return mc(
          'A circle has radius ' + r + '. What is its area?',
          r * r + 'π',
          [2 * r + 'π', r * r + 'π<sup>2</sup>', (2 * r) * (2 * r) + 'π'],
          'Area = πr<sup>2</sup> = π · ' + r + '<sup>2</sup> = ' + (r * r) + 'π.'
        );
      },
    },
    {
      id: 'geo-similar', unit: 'u8', topic: 'Similar triangles',
      make: function () {
        var a = R(3, 9), b = R(4, 12), k = R(2, 4);
        return num(
          'Two triangles are similar. The first has a side of ' + a + ' and the corresponding side of the second is ' + (a * k) +
            '. If another side of the first triangle is ' + b + ', find the matching side of the second triangle.',
          b * k,
          'The scale factor is ' + (a * k) + ' / ' + a + ' = ' + k + '. Multiply the matching side: ' + b + ' × ' + k + ' = ' + (b * k) + '.'
        );
      },
    },
    {
      id: 'geo-complement', unit: 'u1', topic: 'Angle pairs',
      make: function () {
        var a = R(15, 75);
        return num(
          'An angle measures ' + a + '°. What is the measure of its complement?',
          90 - a,
          'Complementary angles add to 90°: 90 - ' + a + ' = ' + (90 - a) + '°.'
        );
      },
    },
    {
      id: 'geo-midpoint', unit: 'u1', topic: 'Midpoint',
      make: function () {
        var x1 = R(-8, 8), x2 = R(-8, 8), y1 = R(-8, 8), y2 = R(-8, 8);
        var mx = (x1 + x2) / 2;
        return num(
          'Find the <b>x-coordinate</b> of the midpoint of (' + x1 + ', ' + y1 + ') and (' + x2 + ', ' + y2 + ').',
          mx,
          'The midpoint x-coordinate is the average: (' + x1 + ' + ' + x2 + ') / 2 = ' + N(mx) + '.'
        );
      },
    },
    {
      id: 'geo-perimeter', unit: 'u11', topic: 'Perimeter and area',
      make: function () {
        var w = R(3, 14), h = R(3, 14);
        return num(
          'A rectangle is ' + w + ' cm by ' + h + ' cm. Find its perimeter in cm.',
          2 * (w + h),
          'Perimeter = 2(length + width) = 2(' + w + ' + ' + h + ') = ' + (2 * (w + h)) + ' cm.'
        );
      },
    },
  ];

  /* ---------------- Algebra 2 ---------------- */
  BANK['algebra-2'] = [
    {
      id: 'a2-slope', unit: 'unit-1', topic: 'Slope of a line',
      make: function () {
        var dx = R(2, 4) * (Math.random() < 0.5 ? 1 : -1);
        var m = R(1, 4) * (Math.random() < 0.5 ? 1 : -1);
        var x1 = R(-5, 5), y1 = R(-5, 5);
        var x2 = x1 + dx, y2 = y1 + m * dx;
        return num(
          'Find the slope of the line through (' + x1 + ', ' + y1 + ') and (' + x2 + ', ' + y2 + ').',
          m,
          'Slope = (y<sub>2</sub> - y<sub>1</sub>) / (x<sub>2</sub> - x<sub>1</sub>) = (' + (y2 - y1) + ') / (' + (x2 - x1) + ') = ' + m + '.'
        );
      },
    },
    {
      id: 'a2-log', unit: 'unit-7', topic: 'Evaluating logarithms',
      make: function () {
        var b = pick([2, 3, 5, 4, 10]), e = R(2, 4);
        return num(
          'Evaluate: &nbsp;log<sub>' + b + '</sub>(' + Math.pow(b, e) + ')',
          e,
          'log<sub>' + b + '</sub>(' + Math.pow(b, e) + ') asks: ' + b + ' to what power gives ' + Math.pow(b, e) + '? Since ' + b + '<sup>' + e + '</sup> = ' + Math.pow(b, e) + ', the answer is ' + e + '.'
        );
      },
    },
    {
      id: 'a2-exp-eq', unit: 'unit-7', topic: 'Exponential equations',
      make: function () {
        var b = R(2, 5), e = R(2, 4);
        return num(
          'Solve for <i>x</i>: &nbsp;' + sup(b, 'x') + ' = ' + Math.pow(b, e),
          e,
          'Write the right side with the same base: ' + Math.pow(b, e) + ' = ' + b + '<sup>' + e + '</sup>. Same base means equal exponents, so x = ' + e + '.'
        );
      },
    },
    {
      id: 'a2-discriminant', unit: 'unit-2', topic: 'The discriminant',
      make: function () {
        var a = R(1, 4), b = R(-8, 8), c = R(-6, 6);
        if (b === 0) b = 3;
        return num(
          'For ' + coef(a, 'x<sup>2</sup>') + plus(b, 'x') + plus(c, '') + ' = 0, find the discriminant b<sup>2</sup> - 4ac.',
          b * b - 4 * a * c,
          'b<sup>2</sup> - 4ac = (' + b + ')<sup>2</sup> - 4(' + a + ')(' + c + ') = ' + (b * b) + ' - ' + (4 * a * c) + ' = ' + (b * b - 4 * a * c) + '.'
        );
      },
    },
    {
      id: 'a2-vertex', unit: 'unit-3', topic: 'Vertex of a parabola',
      make: function () {
        var h = R(-6, 6), b = -2 * h, c = R(-5, 9);
        return num(
          'Find the x-coordinate of the vertex of y = x<sup>2</sup>' + plus(b, 'x') + plus(c, '') + '.',
          h,
          'For y = ax<sup>2</sup> + bx + c, the vertex x-coordinate is -b / (2a) = -(' + b + ') / 2 = ' + h + '.'
        );
      },
    },
    {
      id: 'a2-arith-seq', unit: 'unit-8', topic: 'Arithmetic sequences',
      make: function () {
        var a1 = R(-5, 8), d = R(2, 9), n = R(6, 12);
        return num(
          'An arithmetic sequence starts at ' + a1 + ' with common difference ' + d + '. Find the ' + n + 'th term.',
          a1 + (n - 1) * d,
          'a<sub>n</sub> = a<sub>1</sub> + (n - 1)d = ' + a1 + ' + (' + (n - 1) + ')(' + d + ') = ' + (a1 + (n - 1) * d) + '.'
        );
      },
    },
    {
      id: 'a2-geo-seq', unit: 'unit-8', topic: 'Geometric sequences',
      make: function () {
        var a1 = R(2, 6), r = pick([2, 3]), n = R(4, 6);
        var answer = a1 * Math.pow(r, n - 1);
        return num(
          'A geometric sequence starts at ' + a1 + ' with ratio ' + r + '. Find the ' + n + 'th term.',
          answer,
          'a<sub>n</sub> = a<sub>1</sub> · r<sup>n-1</sup> = ' + a1 + ' · ' + r + '<sup>' + (n - 1) + '</sup> = ' + answer + '.'
        );
      },
    },
    {
      id: 'a2-determinant', unit: 'unit-13', topic: 'Determinants',
      make: function () {
        var a = R(-6, 6), b = R(-6, 6), c = R(-6, 6), d = R(-6, 6);
        return num(
          'Find the determinant of the matrix [[' + a + ', ' + b + '], [' + c + ', ' + d + ']].',
          a * d - b * c,
          'For a 2×2 matrix, det = ad - bc = (' + a + ')(' + d + ') - (' + b + ')(' + c + ') = ' + (a * d) + ' - ' + (b * c) + ' = ' + (a * d - b * c) + '.'
        );
      },
    },
    {
      id: 'a2-complex', unit: 'unit-2', topic: 'Complex numbers',
      make: function () {
        var a = R(-8, 8), b = R(2, 9), c = R(-8, 8), d = R(2, 9);
        return num(
          'Add: &nbsp;(' + a + ' + ' + b + 'i) + (' + c + ' + ' + d + 'i). Enter the <b>imaginary part</b> of the result.',
          b + d,
          'Add real parts and imaginary parts separately: imaginary part = ' + b + ' + ' + d + ' = ' + (b + d) + '.'
        );
      },
    },
  ];

  /* ---------------- AP Precalculus ---------------- */
  BANK['ap-precalculus'] = [
    {
      id: 'pc-trig', unit: 'u3', topic: 'Special trig values',
      make: function () {
        var angles = { 0: ['0', '1'], 30: ['1/2', '√3/2'], 45: ['√2/2', '√2/2'], 60: ['√3/2', '1/2'], 90: ['1', '0'], 180: ['0', '-1'] };
        var angle = pick(Object.keys(angles)), fn = pick(['sin', 'cos']);
        var value = angles[angle][fn === 'sin' ? 0 : 1];
        var pool = ['0', '1', '-1', '1/2', '-1/2', '√2/2', '-√2/2', '√3/2', '-√3/2'].filter(function (v) { return v !== value; });
        return mc(
          'What is ' + fn + '(' + angle + '°)?',
          value,
          shuffle(pool).slice(0, 3),
          'On the unit circle, ' + fn + '(' + angle + '°) is the ' + (fn === 'sin' ? 'y' : 'x') + '-coordinate of the point at ' + angle + '°, which is ' + value + '.'
        );
      },
    },
    {
      id: 'pc-log', unit: 'u2', topic: 'Log properties',
      make: function () {
        var b = pick([2, 3, 5]), i = R(2, 4), j = R(2, 3);
        return num(
          'Evaluate: &nbsp;log<sub>' + b + '</sub>(' + Math.pow(b, i) + ') + log<sub>' + b + '</sub>(' + Math.pow(b, j) + ')',
          i + j,
          'Add the logs by multiplying the arguments, or evaluate each: ' + i + ' + ' + j + ' = ' + (i + j) + '.'
        );
      },
    },
    {
      id: 'pc-growth', unit: 'u2', topic: 'Doubling and growth',
      make: function () {
        var p0 = pick([100, 200, 250, 500]), h = R(2, 5), t = h * R(2, 3);
        var value = p0 * Math.pow(2, t / h);
        return num(
          'A population starts at ' + p0 + ' and doubles every ' + h + ' hours. What is the population after ' + t + ' hours?',
          value,
          'Doublings = ' + t + ' / ' + h + ' = ' + (t / h) + '. Population = ' + p0 + ' · 2<sup>' + (t / h) + '</sup> = ' + value + '.'
        );
      },
    },
    {
      id: 'pc-remainder', unit: 'u1', topic: 'Remainder theorem',
      make: function () {
        var a = R(-3, 3), b = R(-4, 4), c = R(-6, 6), r = R(-3, 3);
        if (r === 0) r = 2;
        var answer = r * r * r + a * r * r + b * r + c;
        return num(
          'If p(x) = x<sup>3</sup>' + plus(a, 'x<sup>2</sup>') + plus(b, 'x') + plus(c, '') + ', find p(' + r + ').',
          answer,
          'Substitute x = ' + r + ': ' + r + '<sup>3</sup> + ' + a + '(' + r + ')<sup>2</sup> + ' + b + '(' + r + ') + ' + c + ' = ' + answer + '.'
        );
      },
    },
    {
      id: 'pc-vector', unit: 'u4', topic: 'Vector magnitude',
      make: function () {
        var t = pick([[3, 4], [5, 12], [8, 15], [7, 24]]), k = R(1, 3);
        var x = t[0] * k, y = t[1] * k;
        return num(
          'Find the magnitude of the vector ⟨' + x + ', ' + y + '⟩.',
          Math.sqrt(x * x + y * y),
          '|v| = √(x<sup>2</sup> + y<sup>2</sup>) = √(' + x * x + ' + ' + y * y + ') = √' + (x * x + y * y) + ' = ' + N(Math.sqrt(x * x + y * y)) + '.'
        );
      },
    },
    {
      id: 'pc-asymptote', unit: 'u1', topic: 'Rational functions',
      make: function () {
        var a = R(-5, 5), h = R(2, 7);
        return num(
          'Find the vertical asymptote of f(x) = (x ' + (a < 0 ? '- ' + Math.abs(a) : '+ ' + a) + ') / (x - ' + h + '). Enter the value of x.',
          h,
          'The denominator is zero when x - ' + h + ' = 0, so the vertical asymptote is x = ' + h + '.'
        );
      },
    },
    {
      id: 'pc-period', unit: 'u3', topic: 'Trig graphs',
      make: function () {
        var B = pick([2, 3, 4, 6]), A = R(2, 5);
        var period = 360 / B;
        return mc(
          'What is the period of y = ' + A + ' sin(' + B + 'x), with x in degrees?',
          period + '°',
          [360 * B + '°', (180 / B) + '°', A + '°'],
          'The period of sin(Bx) is 360° / B = 360 / ' + B + ' = ' + period + '°. The amplitude is ' + A + ' but does not change the period.'
        );
      },
    },
  ];

  /* ---------------- Calculus AB ---------------- */
  BANK['ap-calculus-ab'] = [
    {
      id: 'calc-limit-poly', unit: 'u1', topic: 'Limits by substitution',
      make: function () {
        var a = R(1, 3), b = R(-5, 5), c = R(-6, 6), r = R(-2, 3);
        var answer = a * r * r + b * r + c;
        return num(
          'Find &nbsp;lim<sub>x→' + r + '</sub> (' + coef(a, 'x<sup>2</sup>') + plus(b, 'x') + plus(c, '') + ').',
          answer,
          'A polynomial is continuous, so substitute x = ' + r + ': ' + a + '(' + r + ')<sup>2</sup> + ' + b + '(' + r + ') + ' + c + ' = ' + answer + '.'
        );
      },
    },
    {
      id: 'calc-limit-diff', unit: 'u1', topic: 'Limits of quotients',
      make: function () {
        var a = R(2, 7);
        return num(
          'Find &nbsp;lim<sub>x→' + a + '</sub> (x<sup>2</sup> - ' + (a * a) + ') / (x - ' + a + ').',
          2 * a,
          'Factor the numerator: (x - ' + a + ')(x + ' + a + '). Cancel and substitute: ' + a + ' + ' + a + ' = ' + (2 * a) + '.'
        );
      },
    },
    {
      id: 'calc-deriv-poly', unit: 'u2', topic: 'Derivative at a point',
      make: function () {
        var a = R(-3, 3), b = R(-6, 6), c = R(-8, 8), r = R(-2, 3);
        var answer = 3 * r * r + 2 * a * r + b;
        return num(
          'If f(x) = x<sup>3</sup>' + plus(a, 'x<sup>2</sup>') + plus(b, 'x') + plus(c, '') + ', find f′(' + r + ').',
          answer,
          'f′(x) = 3x<sup>2</sup>' + plus(2 * a, 'x') + plus(b, '') + '. At x = ' + r + ': 3(' + r + ')<sup>2</sup> + ' + (2 * a) + '(' + r + ') + ' + b + ' = ' + answer + '.'
        );
      },
    },
    {
      id: 'calc-product', unit: 'u2', topic: 'Product rule',
      make: function () {
        var a = R(1, 5), b = R(-4, 4);
        var answer = 2 * (1 + b) + (1 + a);
        return num(
          'If f(x) = (x<sup>2</sup> + ' + a + ')(x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + '), find f′(1).',
          answer,
          'f′(x) = 2x(x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ') + (x<sup>2</sup> + ' + a + '). At x = 1: 2(' + (1 + b) + ') + ' + (1 + a) + ' = ' + answer + '.'
        );
      },
    },
    {
      id: 'calc-chain', unit: 'u3', topic: 'Chain rule',
      make: function () {
        var a = R(2, 4), b = R(-5, 5), n = R(2, 3), x = R(0, 2);
        var inner = a * x + b;
        var answer = n * a * Math.pow(inner, n - 1);
        return num(
          'If f(x) = (' + a + 'x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ')<sup>' + n + '</sup>, find f′(' + x + ').',
          answer,
          'Chain rule: f′(x) = ' + n + '(' + a + 'x ' + (b < 0 ? '- ' + Math.abs(b) : '+ ' + b) + ')<sup>' + (n - 1) + '</sup> · ' + a + '. At x = ' + x + ', the inside is ' + inner + ', so f′(' + x + ') = ' + answer + '.'
        );
      },
    },
    {
      id: 'calc-integral', unit: 'u6', topic: 'Definite integrals',
      make: function () {
        var a = R(1, 4) * 3;
        var answer = (a * a * a) / 3;
        return num(
          'Evaluate &nbsp;∫<sub>0</sub><sup>' + a + '</sup> x<sup>2</sup> dx.',
          answer,
          'An antiderivative of x<sup>2</sup> is x<sup>3</sup>/3. Evaluate from 0 to ' + a + ': ' + a + '<sup>3</sup>/3 = ' + answer + '.'
        );
      },
    },
    {
      id: 'calc-tangent', unit: 'u2', topic: 'Slope of a tangent line',
      make: function () {
        var a = R(-4, 5), b = R(-6, 6);
        return num(
          'Find the slope of the tangent line to y = x<sup>2</sup>' + plus(b, 'x') + ' at x = ' + a + '.',
          2 * a + b,
          'dy/dx = 2x + ' + b + '. At x = ' + a + ': 2(' + a + ') + ' + b + ' = ' + (2 * a + b) + '.'
        );
      },
    },
    {
      id: 'calc-area', unit: 'u8', topic: 'Area under a curve',
      make: function () {
        var a = R(1, 5);
        return num(
          'Find the area under y = 2x from x = 0 to x = ' + a + '.',
          a * a,
          'Area = ∫<sub>0</sub><sup>' + a + '</sup> 2x dx = [x<sup>2</sup>]<sub>0</sub><sup>' + a + '</sup> = ' + (a * a) + '.'
        );
      },
    },
  ];

  /* ---------------- Trigonometry ---------------- */
  BANK.trigonometry = [
    {
      id: 'trig-special', unit: 'u3', topic: 'Unit circle values',
      make: function () {
        var data = {
          30: ['1/2', '√3/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['√3/2', '1/2', '√3'],
          120: ['√3/2', '-1/2', '-√3'], 135: ['√2/2', '-√2/2', '-1'], 150: ['1/2', '-√3/2', '-√3/3'],
          210: ['-1/2', '-√3/2', '√3/3'], 240: ['-√3/2', '-1/2', '√3'],
        };
        var angle = pick(Object.keys(data)), fn = pick(['sin', 'cos', 'tan']);
        var value = data[angle][fn === 'sin' ? 0 : fn === 'cos' ? 1 : 2];
        var pool = fn === 'tan'
          ? ['√3/3', '1', '√3', '-1', '-√3', '-√3/3'].filter(function (v) { return v !== value; })
          : ['0', '1', '-1', '1/2', '-1/2', '√2/2', '-√2/2', '√3/2', '-√3/2'].filter(function (v) { return v !== value; });
        return mc(
          'Find ' + fn + '(' + angle + '°).',
          value,
          shuffle(pool).slice(0, 3),
          'At ' + angle + '°, the unit-circle point is (cos, sin) = (' + data[angle][1] + ', ' + data[angle][0] + '), so ' + fn + '(' + angle + '°) = ' + value + '.'
        );
      },
    },
    {
      id: 'trig-radians', unit: 'u1', topic: 'Radians and degrees',
      make: function () {
        var pairs = [[30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [180, 'π'], [270, '3π/2'], [360, '2π']];
        var pair = pick(pairs);
        return mc(
          'Convert ' + pair[0] + '° to radians.',
          pair[1],
          pairs.filter(function (p) { return p[0] !== pair[0]; }).slice(0, 3).map(function (p) { return p[1]; }),
          pair[0] + '° × π/180° = ' + pair[1] + '.'
        );
      },
    },
    {
      id: 'trig-arc', unit: 'u1', topic: 'Arc length',
      make: function () {
        var r = R(2, 12), theta = pick([1, 2, 3, 0.5]);
        return num(
          'A circle has radius ' + r + ' and a central angle of ' + theta + ' radians. Find the arc length.',
          r * theta,
          's = rθ = ' + r + ' × ' + theta + ' = ' + N(r * theta) + '.'
        );
      },
    },
    {
      id: 'trig-law-cos', unit: 'u8', topic: 'Law of cosines',
      make: function () {
        var t = pick([[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13]]);
        return num(
          'A triangle has sides ' + t[0] + ' and ' + t[1] + ' with an included angle of 60°. Find the third side.',
          t[2],
          'c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup> - 2ab cos 60° = ' + (t[0] * t[0]) + ' + ' + (t[1] * t[1]) + ' - ' + (t[0] * t[1]) + ' = ' + (t[2] * t[2]) + ', so c = ' + t[2] + '.'
        );
      },
    },
    {
      id: 'trig-amplitude', unit: 'u4', topic: 'Amplitude and period',
      make: function () {
        var A = R(2, 7), B = pick([2, 3, 4, 5]);
        return num(
          'Find the amplitude of y = ' + A + ' sin(' + B + 'x) - 3.',
          A,
          'The amplitude is |A| = ' + A + '. The vertical shift -3 does not change it.'
        );
      },
    },
    {
      id: 'trig-period', unit: 'u4', topic: 'Amplitude and period',
      make: function () {
        var B = pick([2, 4, 5]);
        return num(
          'Find the period of y = cos(' + B + 'x), with x in radians. Round to two decimals.',
          2 * Math.PI / B,
          'Period = 2π / B = 2π / ' + B + ' ≈ ' + (2 * Math.PI / B).toFixed(2) + '.',
          0.02
        );
      },
    },
    {
      id: 'trig-identity', unit: 'u6', topic: 'Pythagorean identities',
      make: function () {
        var t = pick([[3, 5, 4], [5, 13, 12], [8, 17, 15], [7, 25, 24]]);
        return mc(
          'If sin θ = ' + t[0] + '/' + t[1] + ' and θ is in Quadrant I, find cos θ.',
          t[2] + '/' + t[1],
          [t[0] + '/' + t[1], t[1] + '/' + t[2], '-' + t[2] + '/' + t[1]],
          'cos<sup>2</sup>θ = 1 - sin<sup>2</sup>θ = 1 - ' + (t[0] * t[0]) + '/' + (t[1] * t[1]) + ' = ' + (t[2] * t[2]) + '/' + (t[1] * t[1]) + '. In Quadrant I, cos θ = ' + t[2] + '/' + t[1] + '.'
        );
      },
    },
  ];

  /* ---------------- AP Statistics ---------------- */
  BANK['ap-statistics'] = [
    {
      id: 'stat-sampling-mean', unit: 'unit-5', topic: 'Sampling distributions',
      make: function () {
        return mc(
          'A sample of size n is taken from a population with mean μ and standard deviation σ. What is the mean of the sampling distribution of x̄?',
          'μ',
          ['σ', 'μ / √n', 'x̄'],
          'The sampling distribution of x̄ is centered at the population mean μ. Its standard deviation is σ / √n.'
        );
      },
    },
    {
      id: 'stat-ci-point', unit: 'unit-6', topic: 'Confidence intervals',
      make: function () {
        var phat = pick([0.32, 0.41, 0.48, 0.55, 0.63, 0.72]);
        var me = pick([0.04, 0.05, 0.06, 0.08]);
        return num(
          'A 95% confidence interval for a proportion is (' + (phat - me).toFixed(2) + ', ' + (phat + me).toFixed(2) + '). What is the point estimate?',
          phat,
          'The point estimate is the midpoint of the interval: (' + (phat - me).toFixed(2) + ' + ' + (phat + me).toFixed(2) + ') / 2 = ' + phat.toFixed(2) + '.',
          0.001
        );
      },
    },
    {
      id: 'stat-t-dist', unit: 'unit-7', topic: 'Inference for means',
      make: function () {
        return mc(
          'When σ is unknown and you build a confidence interval for a mean, which distribution should you use?',
          't-distribution with n − 1 degrees of freedom',
          ['standard normal distribution', 'chi-square with n − 1 degrees of freedom', 'F-distribution with 1 and n degrees of freedom'],
          'Replacing σ with the sample standard deviation s introduces extra uncertainty, so use t with n − 1 degrees of freedom.'
        );
      },
    },
    {
      id: 'stat-chi-df', unit: 'unit-8', topic: 'Chi-square tests',
      make: function () {
        var r = R(2, 4), c = R(2, 4);
        return num(
          'A chi-square test for independence uses a ' + r + ' × ' + c + ' two-way table. Find the degrees of freedom.',
          (r - 1) * (c - 1),
          'df = (r - 1)(c - 1) = (' + r + ' - 1)(' + c + ' - 1) = ' + ((r - 1) * (c - 1)) + '.'
        );
      },
    },
    {
      id: 'stat-slope-h0', unit: 'unit-9', topic: 'Inference for slopes',
      make: function () {
        return mc(
          'In a test for the slope of a population regression line, what is the null hypothesis?',
          'β = 0 (no linear relationship)',
          ['β = 1', 'μ = 0', 'p = 0.05'],
          'The null hypothesis says there is no linear relationship between the variables, so the population slope β is 0.'
        );
      },
    },
    {
      id: 'stat-mean', unit: 'unit-1', topic: 'Mean',
      make: function () {
        var mean = R(10, 40), n = 5;
        var values = [];
        for (var i = 0; i < n - 1; i++) values.push(R(mean - 8, mean + 8));
        var sum = values.reduce(function (a, b) { return a + b; }, 0);
        values.push(mean * n - sum);
        return num(
          'Find the mean of: ' + values.join(', ') + '.',
          mean,
          'Add the values: ' + values.join(' + ') + ' = ' + (mean * n) + '. Divide by 5: ' + (mean * n) + ' / 5 = ' + mean + '.'
        );
      },
    },
    {
      id: 'stat-median', unit: 'unit-1', topic: 'Median',
      make: function () {
        var base = R(5, 30), values = [];
        for (var i = 0; i < 7; i++) values.push(base + R(-9, 9));
        values.sort(function (a, b) { return a - b; });
        return num(
          'Find the median of: ' + values.join(', ') + '.',
          values[3],
          'Sort the data (it is shown sorted). With 7 values, the median is the 4th: ' + values[3] + '.'
        );
      },
    },
    {
      id: 'stat-zscore', unit: 'unit-1', topic: 'z-scores',
      make: function () {
        var mean = R(50, 80), sd = pick([4, 5, 8, 10]), z = R(-3, 3);
        if (z === 0) z = 2;
        var x = mean + z * sd;
        return num(
          'A distribution has mean ' + mean + ' and standard deviation ' + sd + '. Find the z-score of x = ' + x + '.',
          z,
          'z = (x - μ) / σ = (' + x + ' - ' + mean + ') / ' + sd + ' = ' + z + '.'
        );
      },
    },
    {
      id: 'stat-complement', unit: 'unit-4', topic: 'Probability rules',
      make: function () {
        var p = pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.7, 0.8]);
        return num(
          'If P(A) = ' + p + ', find P(not A).',
          Math.round((1 - p) * 100) / 100,
          'The complement rule: P(not A) = 1 - P(A) = 1 - ' + p + ' = ' + Math.round((1 - p) * 100) / 100 + '.',
          0.001
        );
      },
    },
    {
      id: 'stat-empirical', unit: 'unit-1', topic: 'Normal distribution',
      make: function () {
        return mc(
          'In a roughly normal distribution, about what percent of values lie within <b>two</b> standard deviations of the mean?',
          '95%',
          ['68%', '99.7%', '50%'],
          'The empirical (68-95-99.7) rule: about 68% within 1 SD, 95% within 2 SD, and 99.7% within 3 SD.'
        );
      },
    },
    {
      id: 'stat-regression', unit: 'unit-2', topic: 'Regression predictions',
      make: function () {
        var a = R(10, 40), b = R(2, 9), x = R(3, 12);
        return num(
          'A least-squares line is ŷ = ' + a + ' + ' + b + 'x. Predict y when x = ' + x + '.',
          a + b * x,
          'Substitute x = ' + x + ': ŷ = ' + a + ' + ' + b + '(' + x + ') = ' + (a + b * x) + '.'
        );
      },
    },
    {
      id: 'stat-conditional', unit: 'unit-4', topic: 'Conditional probability',
      make: function () {
        var a = R(8, 20), b = R(5, 15), c = R(4, 12), d = R(6, 18);
        var answer = frac(a, a + c);
        return mc(
          'In a two-way table, group A has ' + a + ' successes and ' + c + ' failures. Find P(success | group A).',
          answer,
          [frac(c, a + c), frac(a, a + b + c + d), frac(a + c, a + b + c + d)],
          'Given group A, the denominator is only group A: ' + a + ' / (' + a + ' + ' + c + ') = ' + answer + '.'
        );
      },
    },
    {
      id: 'stat-range', unit: 'unit-1', topic: 'Spread',
      make: function () {
        var values = [];
        for (var i = 0; i < 6; i++) values.push(R(5, 60));
        var range = Math.max.apply(null, values) - Math.min.apply(null, values);
        return num(
          'Find the range of: ' + values.join(', ') + '.',
          range,
          'Range = maximum - minimum = ' + Math.max.apply(null, values) + ' - ' + Math.min.apply(null, values) + ' = ' + range + '.'
        );
      },
    },
  ];

  /* ---------------- AP Physics 1 / C ---------------- */
  var physics = [
    {
      id: 'phys-torque', unit: 'u5', topic: 'Torque',
      make: function () {
        var r = pick([0.2, 0.25, 0.5, 0.75, 1, 1.5]), f = R(10, 80);
        return num(
          'A force of ' + f + ' N is applied perpendicular to a lever arm of ' + r + ' m. Find the torque in N·m.',
          r * f,
          'τ = rF sin 90° = ' + r + ' × ' + f + ' = ' + N(r * f) + ' N·m.',
          0.001
        );
      },
    },
    {
      id: 'phys-rot-ke', unit: 'u6', topic: 'Rotational energy',
      make: function () {
        var inertia = pick([2, 4, 6, 10]), omega = R(2, 6);
        return num(
          'A rotating object has rotational inertia ' + inertia + ' kg·m² and angular speed ' + omega + ' rad/s. Find its rotational kinetic energy in joules.',
          0.5 * inertia * omega * omega,
          'KE<sub>rot</sub> = ½Iω² = ½(' + inertia + ')(' + omega + ')<sup>2</sup> = ' + N(0.5 * inertia * omega * omega) + ' J.'
        );
      },
    },
    {
      id: 'phys-pressure', unit: 'u8', topic: 'Pressure in fluids',
      make: function () {
        var area = pick([2, 4, 5, 10]), pressure = R(10, 80), force = area * pressure;
        return num(
          'A force of ' + force + ' N acts on an area of ' + area + ' m². Find the pressure in pascals.',
          pressure,
          'P = F / A = ' + force + ' / ' + area + ' = ' + pressure + ' Pa.'
        );
      },
    },
    {
      id: 'phys-kinematics', unit: 'u1', topic: 'Kinematics',
      make: function () {
        var v0 = R(0, 20), a = R(2, 6), t = R(2, 8);
        return num(
          'A cart starts at ' + v0 + ' m/s and accelerates at ' + a + ' m/s² for ' + t + ' s. Find its final velocity in m/s.',
          v0 + a * t,
          'v = v<sub>0</sub> + at = ' + v0 + ' + ' + a + ' × ' + t + ' = ' + (v0 + a * t) + ' m/s.'
        );
      },
    },
    {
      id: 'phys-distance', unit: 'u1', topic: 'Kinematics',
      make: function () {
        var a = pick([2, 4, 6, 8]), t = R(2, 6);
        return num(
          'A cart starts from rest and accelerates at ' + a + ' m/s² for ' + t + ' s. How far does it travel, in meters?',
          0.5 * a * t * t,
          'Δx = v<sub>0</sub>t + ½at² = 0 + ½(' + a + ')(' + t + ')<sup>2</sup> = ' + (0.5 * a * t * t) + ' m.'
        );
      },
    },
    {
      id: 'phys-fma', unit: 'u2', topic: "Newton's second law",
      make: function () {
        var m = R(2, 20), a = R(2, 9);
        return num(
          'A net force acts on a ' + m + ' kg object and gives it an acceleration of ' + a + ' m/s². Find the net force in newtons.',
          m * a,
          'F<sub>net</sub> = ma = ' + m + ' × ' + a + ' = ' + (m * a) + ' N.'
        );
      },
    },
    {
      id: 'phys-weight', unit: 'u2', topic: 'Weight',
      make: function () {
        var m = R(2, 25);
        return num(
          'Find the weight of a ' + m + ' kg object on Earth (g = 9.8 m/s²), in newtons. Round to one decimal.',
          m * 9.8,
          'W = mg = ' + m + ' × 9.8 = ' + (m * 9.8).toFixed(1) + ' N.',
          0.11
        );
      },
    },
    {
      id: 'phys-work', unit: 'u3', topic: 'Work and energy',
      make: function () {
        var f = R(10, 60), d = R(2, 12);
        return num(
          'A ' + f + ' N force pushes a box ' + d + ' m in the direction of the force. Find the work done, in joules.',
          f * d,
          'W = Fd cos 0° = ' + f + ' × ' + d + ' = ' + (f * d) + ' J.'
        );
      },
    },
    {
      id: 'phys-ke', unit: 'u3', topic: 'Kinetic energy',
      make: function () {
        var m = R(2, 12), v = R(2, 10);
        return num(
          'Find the kinetic energy of a ' + m + ' kg object moving at ' + v + ' m/s, in joules.',
          0.5 * m * v * v,
          'KE = ½mv² = ½(' + m + ')(' + v + ')<sup>2</sup> = ' + (0.5 * m * v * v) + ' J.'
        );
      },
    },
    {
      id: 'phys-momentum', unit: 'u4', topic: 'Momentum',
      make: function () {
        var m = R(2, 15), v = R(2, 12);
        return num(
          'Find the momentum of a ' + m + ' kg object moving at ' + v + ' m/s, in kg·m/s.',
          m * v,
          'p = mv = ' + m + ' × ' + v + ' = ' + (m * v) + ' kg·m/s.'
        );
      },
    },
    {
      id: 'phys-spring', unit: 'u3', topic: 'Spring potential energy',
      make: function () {
        var k = R(2, 20) * 10, x = pick([0.1, 0.2, 0.3, 0.4, 0.5]);
        return num(
          'A spring with k = ' + k + ' N/m is compressed ' + x + ' m. Find the stored elastic potential energy in joules.',
          0.5 * k * x * x,
          'PE = ½kx² = ½(' + k + ')(' + x + ')<sup>2</sup> = ' + (0.5 * k * x * x) + ' J.',
          0.001
        );
      },
    },
    {
      id: 'phys-oscillation', unit: 'u7', topic: 'Oscillations',
      make: function () {
        var pair = pick([[1, 4], [4, 1], [9, 4], [1, 1]]);
        var m = pair[0], k = pair[1];
        var period = 2 * Math.PI * Math.sqrt(m / k);
        return num(
          'A ' + m + ' kg mass hangs from a spring with k = ' + k + ' N/m. Find the period of oscillation in seconds. Round to two decimals.',
          period,
          'T = 2π√(m/k) = 2π√(' + m + ' / ' + k + ') = 2π(' + N(Math.sqrt(m / k)) + ') ≈ ' + period.toFixed(2) + ' s.',
          0.02
        );
      },
    },
  ];
  BANK['ap-physics-1'] = physics;
  BANK['ap-physics-c-mechanics'] = physics;

  /* ---------------- AP CS A ---------------- */
  BANK['ap-computer-science-a'] = [
    {
      id: 'cs-instance-var', unit: 'unit-3', topic: 'Class design',
      make: function () {
        return mc(
          'Which line correctly declares an instance variable for a <code>Student</code> class?',
          '<code>private int score;</code>',
          ['<code>int score;</code> declared inside a method', '<code>private void score;</code>', '<code>public static score;</code> (no type)'],
          'An instance variable needs an access modifier (usually private), a type, and a name: <code>private int score;</code>.'
        );
      },
    },
    {
      id: 'cs-constructor', unit: 'unit-3', topic: 'Constructors',
      make: function () {
        return mc(
          'What is the purpose of a constructor?',
          'Initialize the instance variables of a new object',
          ['Return a value to the caller', 'Create a new class at runtime', 'Delete an object from memory'],
          'A constructor runs when an object is created with <code>new</code> and sets up its initial state. It has no return type.'
        );
      },
    },
    {
      id: 'cs-mod', unit: 'unit-1', topic: 'Integer division and modulo',
      make: function () {
        var a = R(11, 40), b = R(3, 9);
        var op = pick(['/', '%']);
        var answer = op === '/' ? Math.floor(a / b) : a % b;
        return mc(
          'In Java, what is the value of <code>' + a + ' ' + op + ' ' + b + '</code>? (both are ints)',
          answer,
          op === '/' ? [Math.round(a / b), a % b, a - b] : [Math.floor(a / b), Math.round(a / b), b],
          op === '/' ? 'Integer division drops the remainder: ' + a + ' / ' + b + ' = ' + answer + '.' : 'The remainder is ' + answer + ' because ' + b + ' × ' + Math.floor(a / b) + ' = ' + (b * Math.floor(a / b)) + ' and ' + a + ' - ' + (b * Math.floor(a / b)) + ' = ' + answer + '.'
        );
      },
    },
    {
      id: 'cs-loop', unit: 'unit-2', topic: 'Tracing loops',
      make: function () {
        var n = R(10, 30), k = R(2, 5);
        var count = Math.ceil(n / k);
        return num(
          'How many times does this loop print?<br><code>for (int i = 0; i &lt; ' + n + '; i += ' + k + ') {<br>&nbsp;&nbsp;System.out.println(i);<br>}</code>',
          count,
          'i takes the values 0, ' + k + ', ' + (2 * k) + ', … less than ' + n + '. Ceiling of ' + n + ' / ' + k + ' = ' + count + ' iterations.'
        );
      },
    },
    {
      id: 'cs-substring', unit: 'unit-1', topic: 'String methods',
      make: function () {
        var word = pick(['computer', 'statistics', 'geometry', 'variable', 'algorithm']);
        var start = R(0, word.length - 3), end = R(start + 1, word.length);
        var answer = word.substring(start, end);
        return mc(
          'What is returned by <code>"' + word + '".substring(' + start + ', ' + end + ')</code>?',
          answer,
          [word.substring(start), word.substring(end), word.substring(Math.max(0, start - 1), end)],
          'substring(start, end) includes <b>start</b> but not <b>end</b>, so it returns "' + answer + '".'
        );
      },
    },
    {
      id: 'cs-indexof', unit: 'unit-1', topic: 'String methods',
      make: function () {
        var word = pick(['banana', 'success', 'letter', 'science', 'campus']);
        var ch = pick(word.split(''));
        return num(
          'What does <code>"' + word + '".indexOf("' + ch + '")</code> return?',
          word.indexOf(ch),
          'indexOf finds the first occurrence (0-based). In "' + word + '", "' + ch + '" first appears at index ' + word.indexOf(ch) + '.'
        );
      },
    },
    {
      id: 'cs-precedence', unit: 'unit-1', topic: 'Expressions and precedence',
      make: function () {
        var a = R(2, 9), b = R(2, 9), c = R(2, 9);
        return num(
          'What is the value of <code>' + a + ' + ' + b + ' * ' + c + '</code> in Java?',
          a + b * c,
          'Multiplication happens before addition: ' + b + ' × ' + c + ' = ' + (b * c) + ', then ' + a + ' + ' + (b * c) + ' = ' + (a + b * c) + '.'
        );
      },
    },
    {
      id: 'cs-concat', unit: 'unit-1', topic: 'String concatenation',
      make: function () {
        var a = R(1, 9), b = R(1, 9);
        return mc(
          'What is printed by <code>System.out.println(' + a + ' + ' + b + ' + "' + 'x' + '")</code>?',
          String(a + b) + 'x',
          [String(a) + String(b) + 'x', String(a) + 'x' + String(b), String(a + b + 1) + 'x'],
          'Java evaluates left to right: ' + a + ' + ' + b + ' is int addition = ' + (a + b) + ', then + "x" makes the string "' + (a + b) + 'x".'
        );
      },
    },
    {
      id: 'cs-loop-sum', unit: 'unit-2', topic: 'Tracing loops',
      make: function () {
        var n = R(4, 12);
        return num(
          'What is the value of <code>sum</code> after this code?<br><code>int sum = 0;<br>for (int i = 1; i &lt;= ' + n + '; i++) { sum += i; }</code>',
          n * (n + 1) / 2,
          'The loop adds 1 through ' + n + '. Sum = n(n + 1)/2 = ' + n + ' × ' + (n + 1) + ' / 2 = ' + (n * (n + 1) / 2) + '.'
        );
      },
    },
    {
      id: 'cs-array', unit: 'unit-4', topic: 'Arrays',
      make: function () {
        var values = [];
        for (var i = 0; i < 6; i++) values.push(R(1, 50));
        var idx = R(0, 5);
        return num(
          'Given <code>int[] a = {' + values.join(', ') + '};</code>, what is <code>a[' + idx + ']</code>?',
          values[idx],
          'Java arrays are 0-indexed. Counting from a[0], index ' + idx + ' holds ' + values[idx] + '.'
        );
      },
    },
  ];

  /* ---------------- Discrete Math ---------------- */
  BANK['discrete-math'] = [
    {
      id: 'disc-powerset', unit: 'u3', topic: 'Sets',
      make: function () {
        var n = R(3, 7);
        return num(
          'A set has ' + n + ' elements. How many subsets does it have?',
          Math.pow(2, n),
          'Each element is either in or out, so there are 2<sup>' + n + '</sup> = ' + Math.pow(2, n) + ' subsets.'
        );
      },
    },
    {
      id: 'disc-perm', unit: 'u4', topic: 'Permutations',
      make: function () {
        var n = R(5, 9), k = R(2, 4);
        var answer = 1;
        for (var i = 0; i < k; i++) answer *= n - i;
        return num(
          'Evaluate P(' + n + ', ' + k + ').',
          answer,
          'P(n, k) = n! / (n - k)! = ' + n + ' × ' + (n - 1) + (k > 2 ? ' × ' + (n - 2) : '') + (k > 3 ? ' × ' + (n - 3) : '') + ' = ' + answer + '.'
        );
      },
    },
    {
      id: 'disc-comb', unit: 'u4', topic: 'Combinations',
      make: function () {
        var n = R(5, 10), k = R(2, 4);
        var answer = 1;
        for (var i = 1; i <= k; i++) answer = (answer * (n - k + i)) / i;
        return num(
          'Evaluate C(' + n + ', ' + k + ').',
          answer,
          'C(n, k) = n! / (k!(n - k)!) = ' + Math.round(answer) + '. (Order does not matter, so divide the permutation count by ' + k + '!.)'
        );
      },
    },
    {
      id: 'disc-mod', unit: 'u5', topic: 'Modular arithmetic',
      make: function () {
        var a = R(30, 120), m = R(5, 12);
        return num(
          'Find ' + a + ' mod ' + m + '.',
          a % m,
          'Divide: ' + a + ' = ' + m + ' × ' + Math.floor(a / m) + ' + ' + (a % m) + '. The remainder is ' + (a % m) + '.'
        );
      },
    },
    {
      id: 'disc-gcd', unit: 'u5', topic: 'Number theory',
      make: function () {
        var t = pick([[12, 18], [24, 36], [15, 25], [21, 28], [30, 45], [16, 40]]);
        var k = R(1, 4), a = t[0] * k, b = t[1] * k;
        return num(
          'Find gcd(' + a + ', ' + b + ').',
          gcd(a, b),
          'Euclid’s algorithm: gcd(' + a + ', ' + b + ') = ' + gcd(a, b) + '.'
        );
      },
    },
    {
      id: 'disc-graph', unit: 'u7', topic: 'Graph theory',
      make: function () {
        var n = R(4, 10);
        return num(
          'How many edges does the complete graph K<sub>' + n + '</sub> have?',
          (n * (n - 1)) / 2,
          'Every pair of the ' + n + ' vertices is connected: C(' + n + ', 2) = ' + (n * (n - 1)) / 2 + '.'
        );
      },
    },
    {
      id: 'disc-recurrence', unit: 'u6', topic: 'Recurrences',
      make: function () {
        var a1 = R(1, 5), r = R(2, 4), c = R(1, 6);
        var a2 = r * a1 + c, a3 = r * a2 + c;
        return num(
          'A sequence satisfies a<sub>1</sub> = ' + a1 + ' and a<sub>n</sub> = ' + r + 'a<sub>n-1</sub> + ' + c + '. Find a<sub>3</sub>.',
          a3,
          'a<sub>2</sub> = ' + r + '(' + a1 + ') + ' + c + ' = ' + a2 + '. a<sub>3</sub> = ' + r + '(' + a2 + ') + ' + c + ' = ' + a3 + '.'
        );
      },
    },
    {
      id: 'disc-truth', unit: 'u1', topic: 'Logic',
      make: function () {
        var n = R(2, 4);
        return num(
          'How many rows are in a truth table with ' + n + ' propositional variables?',
          Math.pow(2, n),
          'Each variable has 2 possible values, so the table needs 2<sup>' + n + '</sup> = ' + Math.pow(2, n) + ' rows.'
        );
      },
    },
  ];

  window.ZM_PRACTICE = {
    bank: BANK,
    grade: function (question, given) {
      if (question.type === 'mc') {
        return String(given) === String(question.answer);
      }
      var raw = String(given || '').trim().replace(/[−–—]/g, '-').replace(/,/g, '');
      if (!raw) return false;
      var value;
      if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(raw)) {
        var parts = raw.split('/');
        value = Number(parts[0]) / Number(parts[1]);
      } else {
        value = Number(raw);
      }
      if (!isFinite(value)) return false;
      var expected = Number(question.answer);
      return Math.abs(value - expected) <= (question.tol || 0) + 1e-9;
    },
    courses: Object.keys(BANK),
    forCourse: function (id) {
      return BANK[id] || [];
    },
    mixed: function () {
      var all = [];
      Object.keys(BANK).forEach(function (courseId) {
        BANK[courseId].forEach(function (gen) {
          all.push({ courseId: courseId, gen: gen });
        });
      });
      return all;
    },
    count: function () {
      return Object.keys(BANK).reduce(function (n, id) { return n + BANK[id].length; }, 0);
    },
  };
})();
