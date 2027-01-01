// Shared in-person First Aid and CPR service-area copy.
// Loaded in the browser before expansion.js and app.js, and required by Node.
var FirstAidTrainingCopy = {
  TITLE: 'First Aid & CPR Training in Chatham-Kent, Sarnia and Windsor | Soteria Services',
  DESCRIPTION: 'Soteria Services offers in-person First Aid and CPR training on request for companies and workplaces in Lambton County (Sarnia), Chatham-Kent (Chatham), and Essex County (Windsor), covering southwestern Ontario across those three counties. Soteria can travel further on request.',
  OFFERING: 'Soteria Services offers in-person First Aid and CPR training on request for companies and workplaces.',
  AREA: 'Training is available in Lambton County (Sarnia), Chatham-Kent (Chatham), and Essex County (Windsor), covering southwestern Ontario across those three counties. Soteria can travel further on request.',
  CARD_HEADING: 'In-person First Aid and CPR training',
  cardHtml: function (esc) {
    var encode = esc || function (value) { return String(value == null ? '' : value); };
    return '<section class="section" id="in-person-corporate-training"><div class="card"><h2>' + encode(FirstAidTrainingCopy.CARD_HEADING) + '</h2><p>' + encode(FirstAidTrainingCopy.OFFERING) + '</p><p>' + encode(FirstAidTrainingCopy.AREA) + '</p><p>' + encode('Courses delivered as an authorized Canadian Red Cross training partner.') + '</p>' + FirstAidTrainingCopy.programSheet(encode) + '</div></section>';
  },
  crcPartnerHtml: function () {
    return '<section class="crc-partner" id="crc-training-partner"><img src="/assets/crc-training-partner-logo.jpg" alt="Canadian Red Cross Training Partner" width="716" height="283"></section>';
  },
  programSheet: function (esc) {
    var encode = esc || function (value) { return String(value == null ? '' : value); };
    if (typeof CourseSheets !== 'undefined' && CourseSheets.programLinkHtml) return CourseSheets.programLinkHtml(encode);
    return '<p class="course-sheet"><a href="/assets/course-sheets/first-aid-cpr-program.pdf" target="_blank" rel="noopener noreferrer">Download course info sheet (PDF)</a></p>';
  }
};

if (typeof module !== 'undefined') module.exports = FirstAidTrainingCopy;
