(function () {
  'use strict';

  const TOTAL_STEPS = 4;
  let currentStep = 1;
  let generatedResumeText = '';

  const resumeForm = document.getElementById('resumeForm');
  if (!resumeForm) return;

  const stepButtons = document.querySelectorAll('.resume-step');
  const panes = document.querySelectorAll('.resume-pane');
  const prevBtn = document.getElementById('prevStep');
  const nextBtn = document.getElementById('nextStep');
  const generateBtn = document.getElementById('generateResume');
  const educationList = document.getElementById('educationList');
  const experienceList = document.getElementById('experienceList');
  const projectList = document.getElementById('projectList');
  const resumePreview = document.getElementById('resumePreview');
  const previewActions = document.getElementById('previewActions');
  const downloadTxtBtn = document.getElementById('downloadTxt');
  const printResumeBtn = document.getElementById('printResume');

  /* Dynamic block templates */
  function createEducationBlock(index) {
    return (
      '<div class="dynamic-item" data-type="education">' +
      '<div class="dynamic-item-header"><span>Education ' + index + '</span>' +
      (index > 1 ? '<button type="button" class="btn-remove" data-remove>Remove</button>' : '') +
      '</div>' +
      '<div class="form-row">' +
      '<div class="form-group"><label>School / University *</label>' +
      '<input type="text" name="school[]" placeholder="State University" required></div>' +
      '<div class="form-group"><label>Degree *</label>' +
      '<input type="text" name="degree[]" placeholder="B.S. Computer Science" required></div>' +
      '</div>' +
      '<div class="form-row">' +
      '<div class="form-group"><label>Graduation Year *</label>' +
      '<input type="text" name="gradYear[]" placeholder="2026" required></div>' +
      '<div class="form-group"><label>GPA (optional)</label>' +
      '<input type="text" name="gpa[]" placeholder="3.8"></div>' +
      '</div>' +
      '</div>'
    );
  }

  function createExperienceBlock(index) {
    return (
      '<div class="dynamic-item" data-type="experience">' +
      '<div class="dynamic-item-header"><span>Experience ' + index + '</span>' +
      (index > 1 ? '<button type="button" class="btn-remove" data-remove>Remove</button>' : '') +
      '</div>' +
      '<div class="form-row">' +
      '<div class="form-group"><label>Job Title *</label>' +
      '<input type="text" name="jobTitle[]" placeholder="Software Intern" required></div>' +
      '<div class="form-group"><label>Company *</label>' +
      '<input type="text" name="company[]" placeholder="Tech Company Inc." required></div>' +
      '</div>' +
      '<div class="form-row">' +
      '<div class="form-group"><label>Start Date *</label>' +
      '<input type="text" name="startDate[]" placeholder="06/2024" required></div>' +
      '<div class="form-group"><label>End Date *</label>' +
      '<input type="text" name="endDate[]" placeholder="08/2024 or Present" required></div>' +
      '</div>' +
      '<div class="form-group"><label>Responsibilities (one per line) *</label>' +
      '<textarea name="responsibilities[]" rows="3" placeholder="Developed web app using React&#10;Improved page load time by 20%" required></textarea></div>' +
      '</div>'
    );
  }

  function createProjectBlock(index) {
    return (
      '<div class="dynamic-item" data-type="project">' +
      '<div class="dynamic-item-header"><span>Project ' + index + '</span>' +
      '<button type="button" class="btn-remove" data-remove>Remove</button></div>' +
      '<div class="form-group"><label>Project Name *</label>' +
      '<input type="text" name="projectName[]" placeholder="AI Chatbot Assistant" required></div>' +
      '<div class="form-group"><label>Technologies</label>' +
      '<input type="text" name="projectTech[]" placeholder="Python, TensorFlow, Flask"></div>' +
      '<div class="form-group"><label>Description *</label>' +
      '<textarea name="projectDesc[]" rows="2" placeholder="Built a chatbot that answers student FAQs using NLP." required></textarea></div>' +
      '</div>'
    );
  }


  function initDynamicLists() {
    educationList.innerHTML = createEducationBlock(1);
    experienceList.innerHTML = createExperienceBlock(1);
  }

  function countItems(container, type) {
    return container.querySelectorAll('[data-type="' + type + '"]').length;
  }

  document.getElementById('addEducation').addEventListener('click', function () {
    const n = countItems(educationList, 'education') + 1;
    educationList.insertAdjacentHTML('beforeend', createEducationBlock(n));
  });

  document.getElementById('addExperience').addEventListener('click', function () {
    const n = countItems(experienceList, 'experience') + 1;
    experienceList.insertAdjacentHTML('beforeend', createExperienceBlock(n));
  });

  document.getElementById('addProject').addEventListener('click', function () {
    const n = countItems(projectList, 'project') + 1;
    projectList.insertAdjacentHTML('beforeend', createProjectBlock(n));
  });

  document.addEventListener('click', function (e) {
    if (e.target.matches('[data-remove]')) {
      e.target.closest('.dynamic-item').remove();
    }
  });

  function goToStep(step) {
    currentStep = step;

    stepButtons.forEach(function (btn) {
      const s = parseInt(btn.dataset.step, 10);
      btn.classList.toggle('active', s === step);
      btn.classList.toggle('completed', s < step);
    });

    panes.forEach(function (pane) {
      pane.classList.toggle('active', parseInt(pane.dataset.pane, 10) === step);
    });

    prevBtn.disabled = step === 1;
    nextBtn.hidden = step === TOTAL_STEPS;
    generateBtn.hidden = step !== TOTAL_STEPS;

    if (step === TOTAL_STEPS) {
      const header = document.getElementById('header');
      const section = document.getElementById('resume-builder');
      const top = section.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 20;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  stepButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const target = parseInt(btn.dataset.step, 10);
      if (target < currentStep || validateStep(currentStep)) {
        goToStep(target);
      }
    });
  });

  prevBtn.addEventListener('click', function () {
    if (currentStep > 1) goToStep(currentStep - 1);
  });

  nextBtn.addEventListener('click', function () {
    if (validateStep(currentStep) && currentStep < TOTAL_STEPS) {
      goToStep(currentStep + 1);
    }
  });

  function validateStep(step) {
    const pane = document.querySelector('.resume-pane[data-pane="' + step + '"]');
    const inputs = pane.querySelectorAll('input[required], textarea[required]');
    let valid = true;

    inputs.forEach(function (input) {
      if (!input.value.trim()) {
        input.reportValidity();
        valid = false;
      }
    });

    return valid;
  }

  function sanitize(text) {
    if (!text) return '';
    return text
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '')
      .trim();
  }

  function getValues(name) {
    return Array.from(resumeForm.querySelectorAll('[name="' + name + '"]')).map(function (el) {
      return sanitize(el.value);
    });
  }

  function parseBullets(text) {
    return text
      .split(/\n/)
      .map(function (line) {
        return sanitize(line.replace(/^[-•*]\s*/, ''));
      })
      .filter(Boolean);
  }

  function enhanceSummary(summary, role, skills) {
    const s = sanitize(summary);
    const roleLower = role.toLowerCase();
    const skillList = skills.split(',').map(function (k) {
      return k.trim();
    }).filter(Boolean);

    let enhanced = s;
    if (role && enhanced.toLowerCase().indexOf(roleLower) === -1) {
      enhanced = role + ' candidate with ' + (enhanced.charAt(0).toLowerCase() + enhanced.slice(1));
    }

    const topSkills = skillList.slice(0, 4).join(', ');
    if (topSkills && enhanced.toLowerCase().indexOf(topSkills.toLowerCase().split(',')[0]) === -1) {
      enhanced += ' Skilled in ' + topSkills + '.';
    }

    return enhanced;
  }

  function buildAtsResume() {
    const fullName = sanitize(document.getElementById('fullName').value);
    const targetRole = sanitize(document.getElementById('targetRole').value);
    const email = sanitize(document.getElementById('resumeEmail').value);
    const phone = sanitize(document.getElementById('phone').value);
    const location = sanitize(document.getElementById('location').value);
    const linkedin = sanitize(document.getElementById('linkedin').value);
    let summary = sanitize(document.getElementById('summary').value);
    const skills = sanitize(document.getElementById('skills').value);
    const softSkills = sanitize(document.getElementById('softSkills').value);
    const certifications = sanitize(document.getElementById('certifications').value);

    summary = enhanceSummary(summary, targetRole, skills);

    const contactParts = [email, phone, location, linkedin].filter(Boolean);
    const lines = [];

    lines.push(fullName.toUpperCase());
    lines.push(targetRole);
    lines.push(contactParts.join(' | '));
    lines.push('');

    lines.push('PROFESSIONAL SUMMARY');
    lines.push(summary);
    lines.push('');

    const allSkills = [skills, softSkills].filter(Boolean).join(', ');
    lines.push('SKILLS');
    lines.push(allSkills);
    lines.push('');

    const jobTitles = getValues('jobTitle[]');
    const companies = getValues('company[]');
    const startDates = getValues('startDate[]');
    const endDates = getValues('endDate[]');
    const responsibilities = Array.from(
      resumeForm.querySelectorAll('[name="responsibilities[]"]')
    ).map(function (el) {
      return el.value;
    });

    if (jobTitles.some(Boolean)) {
      lines.push('EXPERIENCE');
      jobTitles.forEach(function (title, i) {
        if (!title) return;
        lines.push(title + ' | ' + (companies[i] || ''));
        lines.push((startDates[i] || '') + ' - ' + (endDates[i] || ''));
        parseBullets(responsibilities[i] || '').forEach(function (bullet) {
          lines.push('- ' + bullet);
        });
        lines.push('');
      });
    }

    const schools = getValues('school[]');
    const degrees = getValues('degree[]');
    const gradYears = getValues('gradYear[]');
    const gpas = getValues('gpa[]');

    if (schools.some(Boolean)) {
      lines.push('EDUCATION');
      schools.forEach(function (school, i) {
        if (!school) return;
        let eduLine = degrees[i] + ', ' + school + ' | ' + gradYears[i];
        if (gpas[i]) eduLine += ' | GPA: ' + gpas[i];
        lines.push(eduLine);
      });
      lines.push('');
    }

    const projectNames = getValues('projectName[]');
    const projectTechs = getValues('projectTech[]');
    const projectDescs = Array.from(resumeForm.querySelectorAll('[name="projectDesc[]"]')).map(
      function (el) {
        return el.value;
      }
    );

    if (projectNames.some(Boolean)) {
      lines.push('PROJECTS');
      projectNames.forEach(function (name, i) {
        if (!name) return;
        lines.push(name + (projectTechs[i] ? ' | ' + projectTechs[i] : ''));
        lines.push(sanitize(projectDescs[i] || ''));
        lines.push('');
      });
    }

    if (certifications) {
      lines.push('CERTIFICATIONS');
      certifications.split(',').forEach(function (cert) {
        const c = sanitize(cert);
        if (c) lines.push('- ' + c);
      });
    }

    return lines.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  function buildAtsHtml(text) {
    const sections = text.split('\n\n');
    let html = '<article class="ats-resume">';

    sections.forEach(function (block, idx) {
      const blockLines = block.split('\n').filter(Boolean);
      if (!blockLines.length) return;

      if (idx === 0) {
        html += '<h1 class="ats-name">' + escapeHtml(blockLines[0]) + '</h1>';
        if (blockLines[1]) html += '<p class="ats-role">' + escapeHtml(blockLines[1]) + '</p>';
        if (blockLines[2]) html += '<p class="ats-contact">' + escapeHtml(blockLines[2]) + '</p>';
        return;
      }

      const title = blockLines[0];
      const isSectionHeader = [
        'PROFESSIONAL SUMMARY',
        'SKILLS',
        'EXPERIENCE',
        'EDUCATION',
        'PROJECTS',
        'CERTIFICATIONS',
      ].includes(title);

      if (isSectionHeader) {
        html += '<section class="ats-section">';
        html += '<h2 class="ats-section-title">' + escapeHtml(title) + '</h2>';
        const body = blockLines.slice(1);

        if (title === 'PROFESSIONAL SUMMARY' || title === 'SKILLS') {
          body.forEach(function (line) {
            html += '<p>' + escapeHtml(line) + '</p>';
          });
        } else if (title === 'CERTIFICATIONS') {
          html += '<ul>';
          body.forEach(function (line) {
            html += '<li>' + escapeHtml(line.replace(/^-\s*/, '')) + '</li>';
          });
          html += '</ul>';
        } else {
          let listOpen = false;
          body.forEach(function (line) {
            if (line.startsWith('- ')) {
              if (!listOpen) {
                html += '<ul>';
                listOpen = true;
              }
              html += '<li>' + escapeHtml(line.slice(2)) + '</li>';
            } else if (line.indexOf(' | ') > -1 && line.indexOf(' - ') === -1) {
              if (listOpen) {
                html += '</ul>';
                listOpen = false;
              }
              html += '<p class="ats-entry-title">' + escapeHtml(line) + '</p>';
            } else if (/\d{2}\/\d{4}|Present/i.test(line) || line.indexOf(' - ') > -1) {
              html += '<p class="ats-entry-date">' + escapeHtml(line) + '</p>';
            } else {
              if (listOpen) {
                html += '</ul>';
                listOpen = false;
              }
              html += '<p>' + escapeHtml(line) + '</p>';
            }
          });
          if (listOpen) html += '</ul>';
        }
        html += '</section>';
      }
    });

    html += '</article>';
    return html;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  resumeForm.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateStep(currentStep)) return;

    for (let s = 1; s <= TOTAL_STEPS; s++) {
      if (!validateStep(s)) {
        goToStep(s);
        return;
      }
    }

    generatedResumeText = buildAtsResume();
    resumePreview.innerHTML = buildAtsHtml(generatedResumeText);
    previewActions.hidden = false;

    resumePreview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    generateBtn.textContent = 'Resume Generated!';
    generateBtn.disabled = true;
    setTimeout(function () {
      generateBtn.textContent = 'Generate ATS Resume';
      generateBtn.disabled = false;
    }, 2000);
  });

  downloadTxtBtn.addEventListener('click', function () {
    if (!generatedResumeText) return;
    const name = sanitize(document.getElementById('fullName').value).replace(/\s+/g, '_') || 'resume';
    const blob = new Blob([generatedResumeText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name + '_ATS_Resume.txt';
    a.click();
    URL.revokeObjectURL(url);
  });

  printResumeBtn.addEventListener('click', function () {
    if (!generatedResumeText) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(
      '<!DOCTYPE html><html><head><title>ATS Resume</title>' +
        '<style>body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.4;' +
        'max-width:8.5in;margin:0 auto;padding:0.5in;color:#000;}' +
        'h1{font-size:16pt;text-align:center;margin:0 0 4px;}h2{font-size:11pt;' +
        'text-transform:uppercase;border-bottom:1px solid #000;margin:12px 0 4px;}' +
        'p{margin:0 0 4px;}ul{margin:4px 0 8px 18px;padding:0;}li{margin-bottom:2px;}' +
        '.role,.contact{text-align:center;}.contact{font-size:10pt;}</style></head><body>' +
        buildAtsHtml(generatedResumeText) +
        '</body></html>'
    );
    printWindow.document.close();
    printWindow.focus();
    setTimeout(function () {
      printWindow.print();
    }, 300);
  });

  /* Scroll to builder when coming from Resume Building link */
  if (window.location.hash === '#resume-builder') {
    setTimeout(function () {
      const section = document.getElementById('resume-builder');
      const header = document.getElementById('header');
      if (section) {
        window.scrollTo({
          top: section.offsetTop - header.offsetHeight,
          behavior: 'smooth',
        });
      }
    }, 100);
  }

  initDynamicLists();
  goToStep(1);
})();
