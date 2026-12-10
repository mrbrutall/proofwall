/**
 * ProofWall Supabase REST Client (Zero external dependencies)
 * Handles REST API calls to Supabase + client-side 120x120 avatar compression.
 */
(function (global) {
  'use strict';

  var SUPABASE_URL = 'https://bqnknssxqrahbdmvmvmh.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_BK9AFgyk17xOoZFRae1E5A_uDY_qagI';

  function buildHeaders(extra) {
    var headers = {
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': 'application/json'
    };
    if (SUPABASE_ANON_KEY.indexOf('eyJ') === 0) {
      headers['Authorization'] = 'Bearer ' + SUPABASE_ANON_KEY;
    }
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        headers[k] = extra[k];
      });
    }
    return headers;
  }

  function request(path, options) {
    var opts = options || {};
    var fetchOpts = {
      method: opts.method || 'GET',
      headers: buildHeaders(opts.headers)
    };
    if (opts.body !== undefined) {
      fetchOpts.body = JSON.stringify(opts.body);
    }
    return fetch(SUPABASE_URL + '/rest/v1/' + path, fetchOpts).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error('Supabase HTTP ' + res.status + ': ' + txt);
        });
      }
      if (res.status === 204) return null;
      return res.text().then(function (txt) {
        return txt ? JSON.parse(txt) : null;
      });
    });
  }

  function getWall(wallId) {
    return request('walls?id=eq.' + encodeURIComponent(wallId) + '&limit=1').then(function (rows) {
      return rows && rows.length ? rows[0] : null;
    });
  }

  function createWall(wallData) {
    return request('walls', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: wallData
    }).then(function (rows) {
      return rows && rows.length ? rows[0] : wallData;
    });
  }

  function updateWall(wallId, patch) {
    return request('walls?id=eq.' + encodeURIComponent(wallId), {
      method: 'PATCH',
      headers: { 'Prefer': 'return=representation' },
      body: patch
    }).then(function (rows) {
      return rows && rows.length ? rows[0] : null;
    });
  }

  function listTestimonials(wallId, onlyApproved) {
    var query = 'testimonials?wall_id=eq.' + encodeURIComponent(wallId);
    if (onlyApproved) {
      query += '&approved=eq.true';
    }
    query += '&order=created_at.desc';
    return request(query).then(function (rows) {
      return Array.isArray(rows) ? rows : [];
    });
  }

  function createTestimonial(payload) {
    return request('testimonials', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: payload
    }).then(function (rows) {
      return rows && rows.length ? rows[0] : payload;
    });
  }

  function updateTestimonial(id, patch) {
    return request('testimonials?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { 'Prefer': 'return=representation' },
      body: patch
    }).then(function (rows) {
      return rows && rows.length ? rows[0] : null;
    });
  }

  function deleteTestimonial(id) {
    return request('testimonials?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE'
    });
  }

  /**
   * Compresses an uploaded image File into a 120x120px center-cropped JPEG Data URL.
   */
  function compressAvatarFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) {
        reject(new Error('Please select a valid image file.'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Failed to read image file.')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error('Invalid image format.')); };
        img.onload = function () {
          var size = 120;
          var canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext('2d');

          var minSide = Math.min(img.width, img.height);
          var sx = (img.width - minSide) / 2;
          var sy = (img.height - minSide) / 2;

          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  global.ProofWallSupabase = {
    SUPABASE_URL: SUPABASE_URL,
    SUPABASE_ANON_KEY: SUPABASE_ANON_KEY,
    getWall: getWall,
    createWall: createWall,
    updateWall: updateWall,
    listTestimonials: listTestimonials,
    createTestimonial: createTestimonial,
    updateTestimonial: updateTestimonial,
    deleteTestimonial: deleteTestimonial,
    compressAvatarFile: compressAvatarFile
  };
})(window);
