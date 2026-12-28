# Restores known Arabic/Urdu phrases whose lost bytes became '?'. A candidate only applies where every byte that
# survived matches exactly and every '?' sits where the candidate has one of the 27 bytes cp1252 lost.
import re
LOST = set([0x80] + list(range(0x82, 0x8d)) + [0x8e] + list(range(0x91, 0x9d)) + [0x9e, 0x9f])
def pattern(s):
    return bytes(0x3f if x in LOST else x for x in s.encode('utf8'))
def bounded(p):
    return re.compile(rb'(?<![\x80-\xbf\xd8-\xdb?])' + re.escape(p) + rb'(?![\xd8-\xdb?])')
CANDIDATES = [
 # Bismillah, verses and duas
 "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ",
 "بَارَكَ اللّٰهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِيْ خَيْرٍ",
 "اَلْحَمْدُ لِلّٰه",
 "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ",
 "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
 "وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
 "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
 "أُعِيذُكَ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ",
 "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
 # Urdu labels and lines that show in English mode
 "ہمارا خاص دن", "اپنی دعاؤں میں ہمیں یاد رکھیے گا", "اللہ تعالیٰ آپ دونوں کو ہمیشہ خوش رکھے۔ آمین",
 "ولیمہ", "نکاح", "عقیقہ", "مہندی", "سالگرہ", "منگنی", "مہندی اور سنگیت", "شادی اور پھیرے", "دلہن کی شام",
 "دولہا کی شام", "محفلِ بسم اللہ", "دعائے خیر", "شادی کی سالگرہ", "سالگرہ عشائیہ", "عشائیہ", "آمین",
 "ریسیپشن", "بارات", "مایوں", "ڈھولکی",
]
def apply(b, report=None):
    for c in CANDIDATES:
        rx = bounded(pattern(c)); new, n = rx.subn(c.encode('utf8'), b)
        if n and report is not None: report[c] = report.get(c, 0) + n
        b = new
    return b
