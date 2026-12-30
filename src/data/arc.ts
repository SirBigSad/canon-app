import type { ThemeTag } from '../types/canon';

export type Lens = 'story' | 'law' | 'poetry' | 'wisdom' | 'prophet' | 'letter' | 'vision';
export interface Section { title: string; when: string; lens: Lens; themes: ThemeTag[]; refs: string }

/**
 * The main reading, in historical order. "1SA 1-15" is a run of chapters; order inside a line is reading order.
 * Dates are the common approximate ones. Where scholars differ widely, the line says so.
 * Psalms, Proverbs, the Gospels and seven letters are not here: they are the day's second reading (see planBuilder.ts).
 */
export const ARC: Section[] = [
  { title: 'Beginnings', when: 'Before recorded history. Israel told these chapters in a world full of rival creation stories.', lens: 'story', themes: ['creation', 'rest', 'grace'], refs: 'GEN 1-11' },
  { title: 'Job’s Question', when: 'Set in an age like Abraham’s, outside Israel. When it was written is widely debated.', lens: 'wisdom', themes: ['lament', 'wisdom', 'justice'], refs: 'JOB 1-42' },
  { title: 'Abraham’s Family', when: 'The age of the patriarchs, traditionally about 2000–1700 BC, between Mesopotamia, Canaan and Egypt.', lens: 'story', themes: ['covenant', 'grace'], refs: 'GEN 12-36' },
  { title: 'Joseph in Egypt', when: 'The end of the patriarchs’ age, as Jacob’s family moves down to Egypt.', lens: 'story', themes: ['covenant', 'wisdom'], refs: 'GEN 37-50' },
  { title: 'Out of Egypt', when: 'The Exodus. Scholars place it in the 1400s or the 1200s BC.', lens: 'story', themes: ['covenant', 'justice'], refs: 'EXO 1-18' },
  { title: 'Covenant at Sinai', when: 'Israel camps at Sinai, a few months out of Egypt.', lens: 'law', themes: ['covenant', 'temple'], refs: 'EXO 19-40' },
  { title: 'Living Near a Holy God', when: 'Still at Sinai, with the tabernacle newly raised in the middle of the camp.', lens: 'law', themes: ['temple', 'justice', 'rest'], refs: 'LEV 1-27' },
  { title: 'Forty Years in the Wilderness', when: 'From Sinai to the plains of Moab: one generation passes and another grows up.', lens: 'story', themes: ['covenant', 'grace'], refs: 'NUM 1-36' },
  { title: 'Moses Says Goodbye', when: 'The plains of Moab, just across the Jordan from the land.', lens: 'law', themes: ['covenant', 'justice'], refs: 'DEU 1-34' },
  { title: 'Into the Land', when: 'Israel enters Canaan near the end of the Bronze Age.', lens: 'story', themes: ['covenant', 'rest'], refs: 'JOS 1-24' },
  { title: 'The Judges', when: 'Before Israel had a king, roughly 1200–1050 BC.', lens: 'story', themes: ['justice', 'grace'], refs: 'JDG 1-21, RUT 1-4' },
  { title: 'Israel Asks for a King', when: 'The first kings, about 1050–1010 BC, with the Philistines pressing in from the coast.', lens: 'story', themes: ['kingdom', 'grace'], refs: '1CH 1-9, 1SA 1-31, 1CH 10' },
  { title: 'David the King', when: 'David’s reign, about 1010–970 BC. Samuel and Chronicles tell it from two angles.', lens: 'story', themes: ['kingdom', 'covenant'], refs: '2SA 1-4, 1CH 11-12, 2SA 5-6, 1CH 13-16, 2SA 7, 1CH 17, 2SA 8-10, 1CH 18-19, 2SA 11-12, 1CH 20, 2SA 13-24, 1CH 21-29' },
  { title: 'Solomon and the Temple', when: 'Solomon’s reign, about 970–930 BC, when the first temple was built.', lens: 'story', themes: ['temple', 'wisdom', 'kingdom'], refs: '1KI 1-2, 2CH 1, 1KI 3-4, SNG 1-8, 1KI 5, 2CH 2, 1KI 6-7, 2CH 3-4, 1KI 8, 2CH 5-7, 1KI 9, 2CH 8, 1KI 10-11, 2CH 9' },
  { title: 'Under the Sun', when: 'Linked by tradition to Solomon. Many scholars date the book centuries later.', lens: 'wisdom', themes: ['wisdom', 'lament'], refs: 'ECC 1-12' },
  { title: 'A Kingdom Split in Two', when: 'After about 930 BC: Israel in the north, Judah in the south.', lens: 'story', themes: ['kingdom', 'justice'], refs: '1KI 12-14, 2CH 10-12, 1KI 15-16, 2CH 13-16, 1KI 17-21, 2CH 17, 1KI 22, 2CH 18-20' },
  { title: 'Elisha and the Kings', when: 'The 800s BC, with Aram and then Assyria growing stronger.', lens: 'story', themes: ['kingdom', 'grace'], refs: '2KI 1-8, 2CH 21, 2KI 9-10, 2CH 22, 2KI 11-12, 2CH 23-24, 2KI 13-14, 2CH 25' },
  { title: 'Prophets to a Comfortable People', when: 'The 700s BC: good years for the wealthy, with Assyria on the horizon.', lens: 'prophet', themes: ['justice', 'covenant'], refs: 'JON 1-4, 2CH 26, AMO 1-9, HOS 1-14' },
  { title: 'Isaiah and the Assyrian Storm', when: 'About 740–700 BC. The northern kingdom falls to Assyria in 722 and Jerusalem barely survives.', lens: 'prophet', themes: ['justice', 'kingdom', 'exile'], refs: '2KI 15, ISA 1-5, 2CH 27, ISA 6-12, 2KI 16, 2CH 28, MIC 1-7, 2KI 17, ISA 13-27, 2KI 18, 2CH 29-31, ISA 28-35, 2CH 32, ISA 36-37, 2KI 19, ISA 38-39, 2KI 20' },
  { title: 'Comfort My People', when: 'Words that look to the end of exile in Babylon, about 540 BC. Whether Isaiah or a later prophet wrote them is debated.', lens: 'prophet', themes: ['exile', 'new_creation', 'grace'], refs: 'ISA 40-66' },
  { title: 'Judah’s Last Good King', when: 'The 600s BC. Assyria falls, Babylon rises, and Josiah finds a lost scroll.', lens: 'prophet', themes: ['justice', 'covenant'], refs: '2KI 21, 2CH 33, NAM 1-3, 2KI 22-23, 2CH 34-35, ZEP 1-3, HAB 1-3' },
  { title: 'Jeremiah Weeps', when: 'About 627–587 BC, the last forty years before Jerusalem falls to Babylon.', lens: 'prophet', themes: ['lament', 'exile', 'covenant'], refs: 'JER 1-20, JER 26, JER 25, JER 46-49, JER 35-36, JER 45, 2KI 24, JER 22-24, JER 27-31' },
  { title: 'Ezekiel by the River', when: 'From 593 BC, among the first captives in Babylon.', lens: 'vision', themes: ['exile', 'temple', 'justice'], refs: 'EZK 1-24' },
  { title: 'The Fall of Jerusalem', when: '588–586 BC. Babylon breaks the walls and burns the temple.', lens: 'prophet', themes: ['exile', 'lament', 'covenant'], refs: 'JER 21, JER 34, JER 37-38, JER 32-33, JER 39, 2KI 25, 2CH 36, JER 50-52, LAM 1-5, OBA 1, JER 40-44' },
  { title: 'New Hearts, Dry Bones', when: 'After the news of Jerusalem’s fall reaches the exiles, 585–571 BC.', lens: 'vision', themes: ['exile', 'temple', 'new_creation'], refs: 'EZK 25-48' },
  { title: 'Daniel in Babylon', when: 'Set at the courts of Babylon and Persia, about 605–535 BC. Many scholars date the finished book to the 160s BC.', lens: 'vision', themes: ['exile', 'kingdom', 'wisdom'], refs: 'DAN 1-12' },
  { title: 'Coming Home', when: 'From 538 BC. Persia lets the exiles return, and the second temple is finished in 516.', lens: 'prophet', themes: ['temple', 'exile', 'kingdom'], refs: 'EZR 1-4, HAG 1-2, ZEC 1-8, EZR 5-6, ZEC 9-14, JOL 1-3' },
  { title: 'Under Persian Rule', when: 'The 400s BC: Esther at the Persian court, Ezra and Nehemiah in Jerusalem.', lens: 'story', themes: ['covenant', 'exile', 'justice'], refs: 'EST 1-10, EZR 7-10, NEH 1-13, MAL 1-4' },
  { title: 'The Church Begins', when: 'About AD 30–49, from Jerusalem out to Syria and Asia Minor.', lens: 'story', themes: ['kingdom', 'grace', 'new_creation'], refs: 'ACT 1-14, GAL 1-6' },
  { title: 'Paul on the Road', when: 'About AD 49–57, on Paul’s journeys through Greece and Asia Minor.', lens: 'letter', themes: ['grace', 'new_creation'], refs: 'ACT 15-17, 1TH 1-5, 2TH 1-3, ACT 18-19, 1CO 1-16, 2CO 1-13, ROM 1-16' },
  { title: 'To Rome in Chains', when: 'About AD 57–62: arrest in Jerusalem, trials, a shipwreck, and Rome.', lens: 'story', themes: ['kingdom', 'grace'], refs: 'ACT 20-28, PHM 1' },
  { title: 'Guard What You Were Given', when: 'The later first century, as the first generation of leaders passes on. Who wrote some of these letters is debated.', lens: 'letter', themes: ['grace', 'wisdom'], refs: '1TI 1-6, TIT 1-3, 2TI 1-4, 2PE 1-3, JUD 1, 2JN 1, 3JN 1' },
  { title: 'All Things New', when: 'Late first century, probably under the emperor Domitian, to seven churches in Asia Minor.', lens: 'vision', themes: ['new_creation', 'kingdom', 'temple'], refs: 'REV 1-22' },
];

/** One is shown before each reading, in turn. */
export const LENSES: Record<Lens, string[]> = {
  story: [
    'Watch for a word or phrase that keeps coming back.', 'Notice who speaks and who is left silent.', 'Look at how the scene opens and closes. The two often mirror each other.',
    'Notice where the story slows down. That is usually the point.', 'Watch what people do rather than what they say.', 'The storyteller seldom gives an opinion. Notice when one slips in.',
    'Watch for a pattern you’ve met before, such as a well, a meal, a brother or a journey.',
  ],
  law: [
    'Look for the reason attached to a rule.', 'Notice who each law protects.', 'Watch for the refrain “I am Yahweh.”', 'Look for what repeats: numbers, places, the order of steps.', 'Notice what is brought near and what is kept apart.',
  ],
  poetry: ['Read each pair of lines together. The second answers the first.', 'Look for the one picture that carries the poem.'],
  wisdom: [
    'Each speaker is partly right. Ask what they are missing.', 'Read the lines in pairs. The second sharpens, repeats or flips the first.', 'Look for pictures drawn from nature.', 'Notice the questions that never get an answer.', 'Watch the turn from complaint to trust, and back.',
  ],
  prophet: [
    'Track who is speaking: the prophet, the people or God.', 'Watch for a charge, then a sentence, then a promise.', 'Look for a picture borrowed from the Exodus.', 'Notice how suddenly the tone turns from judgment to hope.', 'Look for wordplay and pictures from farm and field.', 'Ask what the first hearers were afraid of.',
  ],
  letter: [
    'Look for the turning word: “therefore”, “but now”, “so then”.', 'Ask what question this letter is answering.', 'Notice what is a fact and what is a request.', 'Watch for an Old Testament line behind the argument.', 'Look for a sentence that sums up the whole chapter.',
  ],
  vision: [
    'Read the pictures as pictures first. Ask what they feel like.', 'Look for numbers that repeat.', 'Notice what is measured, sealed or opened.', 'Watch for images borrowed from earlier books.', 'Look for the throne, and who is near it.',
  ],
};
export const QUESTIONS: string[] = [
  'What does God do here before anyone asks?', 'Where would you have been standing in this scene?', 'What are you hoping this passage won’t say?', 'Who here is easy to overlook?',
  'What is being trusted in this passage, and does it hold?', 'What would change this week if this were true?', 'Where do you see patience here?', 'What is worth thanking God for in these chapters?',
  'What here is hard to hear? You can park the question and keep going.', 'What does this show about what God cares about?', 'Where is there room for rest in this passage?',
  'What would you want to ask the writer?', 'Which line would you like to carry through today?',
];

/** Verses worth learning by heart. The plan gives each week one from that week’s own reading. */
export const MEMORY: string[] = `GEN 1:1|GEN 1:27|GEN 12:2|GEN 15:6|GEN 28:15|GEN 50:20|JOB 1:21|JOB 19:25|JOB 42:2|JOB 28:28|EXO 3:14|EXO 14:14|EXO 15:2|EXO 20:3|EXO 33:14|EXO 34:6|LEV 19:18|LEV 26:12|LEV 11:45|NUM 6:24|NUM 14:18|NUM 23:19|DEU 6:5|DEU 7:9|DEU 8:3|DEU 30:19|DEU 31:6|DEU 33:27|JOS 1:9|JOS 24:15|JOS 21:45|JDG 6:12|RUT 1:16|1SA 2:2|1SA 12:24|1SA 16:7|1SA 17:47|1SA 7:12|1CH 16:34|1CH 16:11|1CH 29:11|1CH 28:9|2SA 7:22|2SA 22:31|2SA 22:3|1KI 8:23|1KI 3:9|1KI 18:21|1KI 19:12|SNG 8:7|2CH 7:14|2CH 16:9|2CH 20:12|2CH 20:15|2KI 6:16|ECC 3:1|ECC 3:11|ECC 12:13|JON 2:9|JON 4:2|AMO 5:24|HOS 6:6|HOS 6:3|MIC 6:8|MIC 7:8|ISA 6:8|ISA 9:6|ISA 26:3|ISA 30:15|ISA 40:31|ISA 40:8|ISA 41:10|ISA 43:2|ISA 53:5|ISA 55:6|ISA 61:1|ISA 65:17|NAM 1:7|ZEP 3:17|HAB 3:18|HAB 2:4|JER 9:24|JER 17:7|JER 29:11|JER 31:33|JER 31:3|JER 32:17|JER 33:3|LAM 3:22|LAM 3:23|EZK 11:19|EZK 18:32|EZK 34:11|EZK 36:26|EZK 37:5|EZK 48:35|DAN 2:20|DAN 3:17|DAN 6:26|DAN 12:3|HAG 2:9|ZEC 4:6|ZEC 9:9|JOL 2:13|JOL 2:28|EST 4:14|EZR 7:10|NEH 8:10|NEH 9:17|MAL 3:6|MAL 4:2|ACT 1:8|ACT 2:42|ACT 4:12|ACT 17:28|GAL 2:20|GAL 5:22|1TH 5:18|1CO 13:4|1CO 13:13|1CO 15:58|2CO 4:18|2CO 5:17|2CO 12:9|ROM 5:8|ROM 8:28|ROM 8:38|ROM 12:2|ACT 20:24|1TI 4:12|2TI 1:7|2TI 3:16|TIT 3:5|REV 3:20|REV 4:11|REV 21:4|REV 21:5|JHN 1:14|JHN 3:16|JHN 14:6|JHN 15:5|JHN 11:25|HEB 13:8|HEB 12:1|HEB 11:1|HEB 4:16|PSA 23:1|PSA 27:1|PSA 42:1|PSA 46:10|PSA 51:10|PSA 62:1|PSA 73:26|PSA 84:10|PSA 90:12|PSA 91:1|PSA 100:5|PSA 103:8|PSA 118:24|PSA 119:105|PSA 121:1|PSA 127:1|PSA 133:1|PSA 139:23|PSA 145:18|MAT 5:16|MAT 6:33|MAT 11:28|MAT 22:37|MAT 28:20|MRK 10:45|LUK 9:23|LUK 19:10|PRO 3:5|PRO 4:23|PRO 15:1|PRO 18:10|JAS 1:5|1PE 5:7|PHP 4:6|EPH 2:8|COL 3:12|1JN 1:9|1JN 4:19`.split('|');
