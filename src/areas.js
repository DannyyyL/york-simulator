// Areas: every spot on the map resolves to a name, and entering an important place shows a video-game title banner.
// Tiers, most specific first (smallest area wins, see `rank`): curated places (PLACES), named buildings and grounds from
// the map data, named streets and malls (STREETS, generated once from OSM), broad regions (flag r), then "The Farm".
// The lookup is a uniform grid over flat typed arrays: no allocation, run 4 times a second at most (see tick()).
// Coordinates are local metres (+x east, +z south). Console: stanford.area.at(x, z), .announce(name), .here(), .bench().

// Shapes: b building names (footprints + pad; hull: their convex hull), a named data.areas entries, p polygon [x,z,...],
// c circle [x,z,r], l corridor [x,z,...] with half width w. Flags: i important (banner), r region (fallback + subtitle),
// eat also hides the names in b from the building tier. A single building in b is always hidden from that tier.
const PLACES = [
  // Keele Campus central core
  { n: 'Harry W. Arthurs Common', s: 'The heart of Keele Campus', a: 'Harry W. Arthurs Common', w: 6, i: 1 },
  { n: 'Vari Hall', s: 'Campus icon & rotunda', b: ['Vari Hall'], w: 12, i: 1 },
  { n: 'Ross Building', s: 'North & South Towers', b: ['Ross Building'], w: 12, i: 1 },
  { n: 'Scott Library', s: 'Main campus library', b: ['Scott Library'], w: 12, i: 1 },
  { n: 'Central Square', b: ['Central Square'], w: 10, i: 1 },
  { n: 'First Student Centre', s: 'Student centre', b: ['First Student Centre'], w: 10, i: 1 },
  { n: 'Second Student Centre', s: 'Student centre', b: ['Second Student Centre'], w: 12, i: 1 },
  { n: 'York Lanes', s: 'Campus shops & dining', b: ['York Lanes'], w: 10, i: 1 },
  { n: 'York University Station', s: 'TTC Line 1', c: [152.9, -45.2, 34], i: 1 },
  { n: 'Accolade East', b: ['Accolade East'], w: 10 },
  { n: 'Accolade West', b: ['Accolade West'], w: 10 },
  { n: 'Kaneff Tower', b: ['Kaneff Tower'], w: 10, i: 1 },
  { n: 'Schulich School of Business', b: ['Seymour Schulich Building', 'Rob and Cheryl McEwen Graduate Study and Research Building', 'Executive Learning Centre'], hull: 1, w: 12, eat: 1, i: 1 },
  { n: 'Osgoode Hall Law School', b: ['Ignat Kaneff Building - Osgoode Hall Law School'], w: 12, i: 1 },
  // Engineering & Science
  { n: 'Bergeron Centre', s: 'Lassonde School of Engineering', b: ['Bergeron Centre for Engineering Excellence'], w: 12, i: 1 },
  { n: 'Lassonde Building', b: ['Lassonde Building'], w: 10, i: 1 },
  { n: 'Life Sciences Building', b: ['Life Sciences Building'], w: 10, i: 1 },
  { n: 'Steacie Science Library', b: ['Steacie Science & Engineering Library'], w: 10 },
  { n: 'Petrie Science & Engineering', b: ['Petrie Science & Engineering'], w: 10 },
  // Colleges & Residences
  { n: 'Founders College', b: ['Founders College'], w: 10, i: 1 },
  { n: 'Vanier College', b: ['Vanier College', 'Vanier Residence'], hull: 1, w: 10, i: 1 },
  { n: 'Winters College', b: ['Winters College', 'Winters Residence'], hull: 1, w: 10, i: 1 },
  { n: 'McLaughlin College', b: ['McLaughlin College'], w: 10, i: 1 },
  { n: 'Stong College', b: ['Stong College', 'Stong Residence'], hull: 1, w: 10, i: 1 },
  { n: 'Norman Bethune College', b: ['Norman Bethune College', 'Norman Bethune Residence'], hull: 1, w: 10, i: 1 },
  { n: 'Calumet College', b: ['Calumet College', 'Calumet Residence'], hull: 1, w: 10, i: 1 },
  { n: 'The Quad at York', s: 'Student residences', b: ['Building C1', 'Building C2', 'Building C3', 'Building C4'], hull: 1, w: 12, eat: 1, i: 1 },
  // Nature, Water & Athletics
  { n: 'Stong Pond', s: 'Campus pond & wetlands', a: 'Stong Pond', w: 14, i: 1 },
  { n: 'Boyer Woodlot', s: 'Protected campus forest', a: 'Boyer Woodlot', w: 8, i: 1 },
  { n: 'Danby Woods', s: 'Protected campus forest', a: 'Danby Woods', w: 8, i: 1 },
  { n: 'Osgoode Woodlot', s: 'Campus woodlot', a: 'Osgoode Woodlot', w: 6, i: 1 },
  { n: 'Boynton Woodlot', s: 'Campus woodlot', a: 'Boynton Woodlot', w: 8, i: 1 },
  { n: 'Tait McKenzie Centre', s: 'Athletics & recreation', b: ['Tait McKenzie Centre'], w: 12, i: 1 },
  { n: 'York Lions Stadium', s: 'Home of the Lions', a: 'York Lions Stadium', w: 14, i: 1 },
  { n: 'Sobeys Stadium', s: 'National Bank Open', a: 'Sobeys Stadium', w: 14, i: 1 },
  // Regions (fallback + subtitle)
  { n: 'Academic Core', r: 1, p: [-340, -180, 380, -180, 380, 220, -340, 220] },
  { n: 'Engineering & Science', r: 1, p: [-640, -240, -340, -240, -340, 220, -640, 220] },
  { n: 'Colleges & Residences', r: 1, p: [-700, -650, 500, -650, 500, -180, -340, -180, -340, -240, -700, -240] },
  { n: 'Athletics & Stong Pond', r: 1, p: [-1100, -650, -640, -650, -640, 220, -340, 220, -340, 520, -1100, 520] },
  { n: 'Vaughan', r: 1, p: [-2500, -2500, 2500, -2500, 2500, -660, -2500, -660] },
  { n: 'North York', r: 1, p: [-2500, 550, 2500, 550, 2500, 2500, -2500, 2500] },
];
const FALLBACK = 'Keele Campus';

// Building names from the map that read badly as a place label.
const HIDE = new Set(['York University', 'Tunnel Emergency Exit', 'Modular 1', 'Modular 2', 'Modular 3']);

// name=x,z,x,z,...;more polylines|...  Generated once from data/stanford-osm.json (named highways, simplified to 4 m).
const STREETS = "Albany Road=245,-363,193,-527,195,-538|Aldwinckle Heights=-61,893,-102,755|Alexdon Road=1378,1375,1314,968|Alness Street=1684,-1238,1680,-1249;1728,-1101,1710,-1158;1710,-1158,1684,-1238;2211,-370,2073,-803,2048,-837,2022,-860,1759,-1044,1740,-1068,1728,-1101|Apollo Place=1525,-95,1106,38|Applebaum Terrace=513,603,475,624,406,645|Arboretum Lane=-765,111,-708,97,-691,100;-691,100,-677,117,-663,159,-651,175,-485,127;-420,106,-370,87,-357,74,-316,61;-485,127,-428,109;-428,109,-420,106|Artech Court=-1569,1195,-1674,1195|Ashwarren Road=1676,1693,1021,1891|Assiniboine Road=8,577,454,445;-241,649,8,577|Atkinson Road=84,341,35,181,39,167|Bakersfield Street=1694,1801,1676,1693|Bessemer Court=834,-1207,777,-1117,770,-1076|Black Creek Trail=-1079,209,-1122,198,-1152,168,-1172,180,-1173,194,-1137,289,-1104,346,-1082,354,-1047,356,-1008,380;-515,1272,-504,1272;-504,1272,-499,1272;-1008,380,-998,388;-998,388,-982,394,-905,400,-870,417,-854,452,-817,503,-781,533,-766,589,-704,663,-690,711,-666,756,-593,839,-565,862,-510,890,-495,906,-489,951,-466,982,-456,1007,-454,1043,-476,1076,-533,1124,-561,1234;-274,1509,-255,1577,-247,1644;-499,1272,-471,1277,-444,1292,-408,1358,-393,1369,-337,1371,-287,1403,-241,1409,-208,1446,-200,1464;-132,1442,-200,1464;-272,1517,-123,1469;-339,1786,-317,1775,-293,1748,-247,1644|Blacksmith Crescent=-1656,242,-1697,247,-1911,310,-1924,305,-1939,232,-1922,218,-1669,143|Boake Street=109,547,148,678|Bob O'Link Avenue=1618,-1951,1610,-1906,1632,-1758,1475,-1707,1409,-1679,1401,-1679,1395,-1688,1388,-1758,1541,-1811,1539,-1854,1514,-1940|Boot Terrace=-210,784,-245,670,-241,649|Bowsfield Road=69,777,116,778,418,686|Bratty Road=570,1858,557,1779,566,1763,682,1726,778,1708|Campus Walk=-360,20,-357,73;-144,-130,-80,-149,-55,-191;-631,78,-619,78;-104,-210,-76,-156,-57,-96;-65,-122,-82,-119;-99,-143,-83,-135,-69,-138;-131,-134,-104,-210,-107,-231;-55,-191,-166,-201;-75,-96,-59,-101;-684,79,-660,79;-594,75,-362,6,-360,20,-239,-18;-240,-107,-145,-136;-219,-29,-207,-32,-214,-55,-128,-81,-166,-201;-239,-18,-223,-20,-219,-29,-231,-28,-239,-18;-660,79,-641,78;-641,78,-631,78;-254,-103,-244,-106;-244,-106,-240,-107;-594,75,-601,77;-601,77,-619,78;-357,73,-357,74|Canarctic Drive=684,-210,643,-202;684,-210,864,-257,1045,-314;645,-193,684,-210;643,-202,629,-199;1045,-314,1361,-410,1364,-423,1335,-607|Capstan Gate=1176,-1087,1129,-1228|Carmen Principato Way=745,-786,622,-743;839,-817,745,-786|Catford Road=727,1638,801,1593;801,1593,887,1578;887,1578,962,1562|Ceramic Road=1427,1882,1398,1779,1370,1583;1370,1583,1316,1396|Cobbler Crescent=-773,904,-849,897,-895,850,-858,832,-783,818|Columbia Gate=614,790,642,836,662,907|Cook Road=393,605,148,678;148,678,104,691;-62,743,-37,735;-127,762,-102,755;-184,780,-143,767;-210,784,-184,780;-37,735,57,706;-102,755,-62,743;-264,804,-251,793,-210,784;-143,767,-127,762;104,691,57,706|Council Crescent=801,1593,786,1551,777,1493,754,1452,754,1442,852,1394,887,1578|Creditstone Road=-1133,-1668,-1152,-1755|Delabo Drive=-101,905,-61,893;-254,840,-264,804;-61,893,-20,880;-193,899,-234,903,-254,840;-150,906,-193,899;-150,906,-122,910,-101,905;-20,880,1,875,40,879|Derrydown Road=-266,1946,-257,1902,-246,1882,-104,1740,3,1587,52,1557,183,1515;638,1452,559,1440;183,1515,304,1509;304,1509,362,1501,457,1452,495,1441,559,1440;690,1516,670,1473,638,1452;727,1638,712,1603,690,1516;778,1708,727,1638;822,1794,810,1752,778,1708|Driftwood Avenue=-966,1617,-995,1596,-1114,1536,-1146,1504;-1170,1181,-1088,1129;-783,818,-793,782,-817,742,-874,696,-914,680,-951,674,-991,677,-1033,689;-1088,1129,-938,1079;-952,1634,-966,1617;-828,1022,-787,971,-773,910;-1208,1269,-1198,1222,-1170,1181;-921,1711,-938,1659;-1146,1504,-1173,1462,-1209,1342,-1208,1269;-1033,689,-1221,771,-1429,835;-938,1079,-872,1052,-828,1022;-773,910,-783,818;-938,1659,-952,1634|Driftwood Court=-1033,689,-1062,593;-1065,582,-1076,580,-1079,591,-1062,593,-1065,582|Drumlin Circle=902,-1153,930,-1167,1233,-1261,1237,-1278,1220,-1323,1201,-1343,1165,-1367,1127,-1374,1072,-1363,931,-1317,889,-1291,834,-1207|Elia Lane=489,569,398,597|Evelyn Wiggins Drive=454,445,494,565,614,790;450,443,455,440,460,445,505,576,613,770;613,770,620,786|Finch Avenue West=1825,804,1596,873;1093,1036,1080,1033,883,1089;-482,1574,590,1244,670,1207;883,1089,866,1093;1314,968,1275,981;-927,1692,-1126,1753,-1202,1768;866,1093,763,1128,659,1191;659,1191,584,1230,145,1363;145,1363,-389,1530;-389,1530,-487,1557;-487,1557,-803,1656;-803,1656,-927,1692;1421,935,1314,968;1596,873,1525,896;1444,931,1527,907;1527,907,1828,816;1525,896,1440,920,1421,935;1421,935,1444,931;1098,1035,1093,1036;670,1207,754,1154,887,1110;887,1110,1084,1044,1093,1036;1200,1004,1098,1035;1245,990,1200,1004;1275,981,1245,990;-921,1711,-601,1610;-601,1610,-482,1574|Finch Corridor Recreation Trail=-1302,1532,-1313,1476,-1308,1473;-1302,1532,-1327,1538;-2163,1621,-2134,1617,-2096,1600,-1890,1539,-1824,1544,-1716,1513,-1684,1484,-1662,1474,-1639,1477,-1547,1524;573,809,376,868,339,891,320,919,217,955,197,959,164,951,86,973,66,964;-1327,1538,-1336,1494;607,793,573,809;620,786,707,712,782,699;620,786,607,793;-1539,1529,-1524,1538,-1493,1534,-1348,1492,-1336,1494;-1547,1524,-1539,1529|Finch Corridor Recreational Trail=991,702,995,673,1003,663,1589,463;1589,463,1631,476,1782,403,1900,381,1999,338,2045,330,2175,291,2206,273,2380,233;974,707,991,702;972,708,974,707|Finch Hydro Corridor Recreational Trail=-717,1298,-744,1302,-782,1276,-878,1233,-881,1238;-561,1234,-576,1196,-582,1195,-587,1241,-600,1258,-682,1294,-702,1290,-710,1294;38,973,17,1020,2,1034,-107,1036,-169,1053,-261,1138,-317,1145,-475,1199,-488,1214,-499,1272;-1177,1437,-1098,1412,-1043,1369,-975,1294,-888,1265,-896,1250,-890,1247;-890,1247,-881,1238;-710,1294,-717,1298;-1308,1473,-1184,1439;-1184,1439,-1177,1437;66,964,38,973|Fine Arts Road=39,167,234,106;234,106,354,70;354,70,378,63|Fletcherdon Crescent=-1603,736,-1637,755,-1811,808,-1821,805,-1844,719,-1687,673,-1659,656|Flint Road=1910,-936,1800,-776,1756,-738,1677,-703,1652,-681,1628,-629,1629,-579,1654,-414,1670,-209;1670,-209,1721,84;1721,84,1782,403|Forge Drive=-797,1562,-813,1531,-850,1500,-883,1491,-949,1513,-969,1513,-1026,1485,-1040,1456|Founders Road=-203,-643,-199,-630;-130,-479,-189,-632;-199,-630,-161,-471;-189,-632,-194,-646|Fountainhead Road=120,1237,57,1249,-63,1243,-218,1269|Four Winds Drive=835,853,821,858;835,853,881,837;881,837,1009,792;821,858,791,867;791,867,240,1032,176,1089,82,1118|Gosford Boulevard=-1669,143,-1677,93;-1569,1195,-1532,1028,-1528,973,-1534,923;-1576,1280,-1570,1243;-1688,584,-1724,451,-1723,422,-1709,387,-1671,336,-1656,242;-1534,923,-1546,869;-1677,93,-1683,49;-1656,242,-1659,201;-1659,201,-1669,143;-1570,1243,-1569,1195;-1546,869,-1578,775,-1673,636,-1688,584|Great Gulf Drive=568,-1586,614,-1585,800,-1493,830,-1489,888,-1501,924,-1535,1141,-1885,1144,-1901,927,-2118,919,-2120,570,-1793,531,-1749;485,-1724,434,-1718;434,-1718,445,-1713,485,-1724|Hackett Avenue=271,497,312,629|Haynes Avenue=189,522,300,886;155,320,173,377,178,483,189,522|Herzberg Gardens=337,712,381,860|Highway 407=-674,-1763,-970,-1664;-2666,-1106,-1540,-1438;-970,-1664,-1419,-1512;-1540,-1438,-1179,-1561;-1419,-1512,-1879,-1365,-2574,-1163;-985,-1626,-665,-1735;-1179,-1561,-985,-1626|Hoover Crescent=-938,1079,-970,1010,-981,1005,-1013,1009,-1043,1000,-1086,946,-1084,939,-959,901,-890,978,-828,1022|Hoover Road=-439,530,-450,496,-452,437,-451,412,-440,398;-585,548,-493,523;-493,523,-445,519|Howard Moscoe Way=-682,-274,-661,-279;-533,-319,-509,-335,-519,-370;-565,-515,-570,-531;-519,-370,-525,-389;-537,-428,-565,-515;-525,-389,-537,-428;-661,-279,-533,-319|Hullmar Drive=-1683,49,-1639,45;-1576,1280,-1653,1285,-1679,1294,-1737,1336,-1787,1352,-1823,1356;-1683,49,-1796,14;-1639,45,-1567,25;-1500,1329,-1546,1298;-1546,1298,-1576,1280|Ian Macdonald Boulevard=-44,-478,9,-455,43,-424,83,-364,100,-318;-745,3,-764,51,-765,111;-738,-127,-723,-43,-745,3;-539,-248,-454,-274;-267,-407,-239,-427,-212,-435,-162,-429;-44,-478,-82,-484,-130,-479;-105,-447,-106,-470,-120,-479;-165,-467,-176,-447,-172,-435,-162,-429;-130,-479,-161,-471;-679,-216,-704,-200,-724,-178,-735,-157,-738,-127;-669,-177,-633,-184,-613,-208;-679,-216,-687,-202,-686,-191,-669,-177;-718,-166,-669,-177;-613,-208,-599,-227,-578,-236;-656,-225,-669,-221;-634,-231,-642,-229;-539,-248,-634,-231;-613,-208,-616,-220,-634,-231;-454,-274,-349,-310,-267,-407;-162,-429,-132,-429,-105,-447;-165,-467,-231,-436,-267,-407;130,-220,155,-143;166,-110,169,-100;198,-9,169,-100;-161,-471,-165,-467;-642,-229,-656,-225;-669,-221,-679,-216;287,280,198,-9;100,-318,130,-220;-105,-447,-85,-465,-44,-478;-578,-236,-539,-248;-738,-127,-734,-145,-718,-166;155,-143,166,-110|Jack Wiggins Lane=136,637,481,532|James Gillies Street=408,-115,402,-132;408,-115,416,-73,381,4,378,63;333,-92,326,-109;378,63,385,146,404,233;404,233,408,246;352,-279,402,-132|Jane Street=-1567,25,-1522,285;-1319,1507,-1319,1536;-1303,1590,-1300,1577,-1306,1544;-1301,1611,-1296,1647;-1598,-226,-1598,-212;-1592,-169,-1586,-179,-1585,-216;-1591,-275,-1597,-264,-1598,-226;-1585,-230,-1585,-263,-1591,-275;-1598,-212,-1599,-179,-1592,-169;-1585,-216,-1585,-230;-1477,554,-1429,835;-1588,-327,-1534,-473;-1591,-1038,-1628,-1167;-1664,-1225,-1646,-1172;-1579,-986,-1591,-1038;-1694,-1347,-1735,-1458;-1708,-1340,-1664,-1225;-1293,1661,-1281,1728;-1308,1533,-1319,1507;-1319,1536,-1318,1547;-1306,1544,-1308,1533;-1318,1547,-1312,1579,-1303,1590;-1591,-275,-1588,-327;-1592,-169,-1589,-120;-1626,-1118,-1590,-983;-1351,1317,-1319,1507;-1429,835,-1366,1227;-1577,-976,-1579,-986;-1646,-1172,-1626,-1118;-1522,285,-1496,441;-1496,441,-1484,510;-1590,-983,-1588,-971;-1569,-913,-1577,-976;-1588,-971,-1576,-922,-1569,-913;-1514,-553,-1519,-644;-1534,-473,-1514,-553;-1519,-644,-1522,-664;-1536,-746,-1548,-815;-1548,-815,-1559,-875;-1559,-875,-1569,-913;-1628,-1167,-1694,-1347;-1522,-664,-1536,-746;-1363,1241,-1358,1275;-1366,1227,-1363,1241;-1358,1275,-1353,1305;-1353,1305,-1351,1317;-1484,510,-1477,554;-1303,1594,-1302,1604;-1303,1590,-1303,1594;-1296,1647,-1293,1661;-1302,1604,-1301,1611;-1589,-120,-1575,-19;-1575,-19,-1567,25|Keele Street=436,-1661,441,-1674,434,-1718;479,-1495,476,-1508;524,-1292,512,-1355;508,-1288,588,-899;565,-1077,524,-1292;645,-193,643,-202;619,-252,629,-199;644,-118,696,164;643,-202,594,-470;594,-470,592,-543,622,-743,605,-885;578,-467,619,-252;962,1562,958,1507;596,-371,612,-373;804,673,714,158;803,762,821,858;899,1179,887,1110;714,158,645,-193;696,164,787,675;951,1510,962,1562;871,1114,938,1445;588,-899,591,-882;601,-904,565,-1077;605,-885,601,-904;825,890,866,1093;434,-1718,427,-1764;419,-1717,426,-1673,436,-1661;872,1036,852,934;631,-189,644,-118;436,-1661,457,-1555;629,-199,631,-189;512,-1355,479,-1495;476,-1508,468,-1545,457,-1555;461,-1506,464,-1492;457,-1555,461,-1506;591,-882,605,-770,573,-580,572,-516,578,-467;958,1507,899,1179;979,1654,962,1562;835,853,804,673;852,934,835,853;408,-1780,419,-1717;987,1704,983,1678;983,1678,979,1654;464,-1492,496,-1352;496,-1352,508,-1288;887,1110,883,1089;866,1093,871,1114;995,1745,987,1704;938,1445,951,1510;821,858,825,890;789,687,803,762;883,1089,872,1036;787,675,789,687|Kidd Terrace=-150,906,-172,822;-172,822,-184,780|Killamarsh Drive=453,1556,505,1534,602,1531,690,1516;378,1711,322,1697,310,1678,289,1599,299,1593,346,1596,388,1587,453,1556|Kinnie Court=-640,1108,-700,1048,-704,1021|Laskay Crescent=-1170,1181,-1231,1121,-1261,1075,-1268,1026,-1264,1009,-1249,990,-1199,974,-1164,1051,-1109,1097,-1088,1129|Le Page Court=987,1704,1356,1593,1370,1583;1370,1583,1385,1571,1635,1490|Leitch Avenue=464,835,353,472;353,472,287,280|Library Lane=-68,175,-52,186,-19,186,25,172;-308,173,-257,171,-216,162,-191,170|Limestone Crescent=1040,-729,1333,-817,1306,-996,1209,-966|Madron Crescent=378,1711,402,1686,480,1656,478,1605,453,1556|Mansur Terrace=173,761,218,909|Maple Avenue=-1261,-241,-1228,-164,-1225,-138,-1286,-24,-1290,0,-1277,34,-1184,132|Maplecrete Road=-1412,-1680,-1460,-1947,-1507,-2100|Martin Ross Avenue=1721,84,2295,-91|McLaughlin Road=-124,-408,-17,-437,-6,-425,6,-382|Mill Street=-1457,-156,-1423,-182,-1365,-189,-1255,-243,-1222,-242,-1197,-249|Milo Park Gate=-1546,869,-1429,835|Murray Ross Parkway=-1218,-333,-1212,-320;804,673,787,675;218,909,129,925;56,957,129,935;-121,1004,-159,1006,-205,998,-257,977,-293,949;-1175,-195,-1184,-251,-1202,-310,-1212,-320;-1212,-320,-1215,-307,-1175,-195;-1175,-195,-1148,-145,-1032,9,-986,105;630,770,552,809,218,909;676,723,630,770;-952,168,-947,178;-986,105,-969,137;-952,168,-952,158,-969,137;-969,137,-960,163,-952,168;54,945,43,948;-52,988,44,960;-121,1004,-52,988;129,925,54,945;43,948,-121,1004;739,695,789,687;787,675,705,693,676,723;44,960,56,957;-293,949,-322,922;676,723,724,700;724,700,739,695;789,687,806,684;129,935,218,909|Nelson Road=-282,453,-305,368;-322,232,-309,272,-302,336;-302,336,-305,368|Niagara Road=-52,344,-50,335,-66,280,-89,287,-72,339,-63,348,-52,344;-42,378,-52,344;-63,348,-52,381|Niska Road=-529,988,-564,983;-564,983,-669,925,-773,910|Northwest Gate=-714,-392,-682,-274;-642,-229,-661,-279;-714,-392,-701,-370,-694,-370;-694,-370,-712,-430;-661,-279,-694,-370;-682,-274,-669,-221;-722,-466,-733,-480;-735,-462,-714,-392;-733,-480,-735,-462;-712,-430,-722,-466|Observatory Road=-180,-208,-107,-231,-93,-225,-73,-231,-69,-242,-81,-249,-100,-242,-107,-231|Ottawa Road=-286,-107,-286,-156,-221,-180,-180,-208;-216,-354,-127,-385,-123,-398,-132,-429;-180,-208,-223,-341,-216,-354|Passenger Dropoff=-781,-591,-827,-579,-836,-585,-848,-651,-813,-669|Passy Crescent=-319,453,-319,487,-303,538,-105,476,-100,468,-120,403|Paulvale Crescent=329,1404,386,1377,548,1326,554,1337,559,1440;297,1431,329,1404;304,1509,294,1459,297,1431;297,1431,295,1399,303,1395,329,1404|Peelar Access Road=-1705,-1594,-1641,-1613|Peelar Road=-1412,-1680,-1641,-1613;-1657,-1659,-1671,-1738,-1690,-1759,-1712,-1766;-1641,-1613,-1657,-1659;-1152,-1755,-1412,-1680|Petrolia Road=1106,38,1045,-314;953,-1000,948,-1016;974,-932,953,-1000;1045,-314,1040,-374,1084,-453,1092,-485,1072,-632,1040,-729;1040,-729,984,-901;984,-901,974,-932|Pioneer Village YRT Bus Terminal=-813,-669,-855,-655,-851,-625;-844,-580,-835,-569,-813,-575;-851,-625,-848,-602;-848,-602,-844,-580;-813,-575,-781,-591|Potsdam Road=-797,1562,-752,1546,-704,1508;-704,1508,-653,1453,-623,1433;-966,1617,-912,1585,-844,1576,-797,1562|Queen Street=-1370,-229,-1261,-71|Red Cedarway=-1659,201,-1621,195,-1601,183,-1601,152,-1613,92,-1630,86,-1677,93|Rideau Road=464,-432,414,-596;308,-578,384,-602,392,-613,391,-638;195,-538,208,-550,308,-578|Romfield Drive=638,1452,647,1379;647,1379,641,1295,708,1261;845,1300,846,1288,837,1275,786,1233,747,1233,708,1261|Romfield Lane=708,1261,677,1217;677,1217,670,1207|Ronrose Drive=461,-1506,530,-1518;530,-1518,567,-1525,574,-1535,551,-1716,531,-1749|San Roccoway=-1272,1599,-1282,1552,-1282,1510,-1223,1504|San Romanoway=-1302,1604,-1272,1599;-1106,1640,-1173,1578,-1272,1599;-1090,1720,-1106,1640|San Varoway=-1090,1720,-1040,1702,-1036,1659,-999,1656,-952,1634|Saywell Avenue=433,735,520,708,559,686|Scholars Walk=-181,201,-169,233;-191,170,-181,201;-121,328,-146,290,-169,233;-196,311,-187,334,-165,347,-147,324,-173,249,-169,233|Secroft Crescent=-1534,923,-1715,972,-1736,973,-1759,962,-1780,900,-1776,884,-1705,872,-1557,827|Seneca Lane=100,149,155,320|Sentinel Road=157,1385,156,1360,116,1226,56,957;157,1385,176,1459;-52,381,-45,407;56,957,54,945;82,1118,107,1240,150,1380,157,1385;69,777,64,734,37,644;43,948,44,960;228,1806,231,1758,194,1627,185,1553;183,1515,180,1480;19,573,-14,468;-14,468,-42,378;-45,407,-26,470;-26,470,8,577;54,945,49,922;43,916,40,879;43,916,43,948;66,1057,82,1118;44,960,66,1057;180,1480,176,1459;185,1553,183,1515;8,577,37,644;69,777,40,852,40,879;37,644,19,573;40,879,68,810,69,777;49,922,43,916|Settler Road=-840,-757,-813,-669;-813,-669,-781,-591;-781,-591,-742,-519,-733,-480|Severn Road=365,-402,308,-578|Shale Gate=1209,-966,1176,-1087|Sheffer Terrace=-37,735,-80,602|Shoreham Court=-1349,477,-1391,340,-1401,343,-1402,355,-1386,359|Shoreham Drive=-1484,510,-1460,511,-1395,491;-1213,412,-1352,467;-1213,412,-1176,388;-1176,388,-1135,355,-1087,303;-1087,303,-1069,279;-947,178,-806,128;-2139,711,-1691,573;-1691,573,-1536,524;-1395,491,-1349,477;-1419,485,-1484,510;-1349,477,-1269,449,-1213,412;-806,128,-765,111;-910,151,-952,168;-1069,279,-1039,243;-765,111,-910,151;-952,168,-1024,220,-1039,243;-1039,243,-947,178;-1536,524,-1484,510;-1352,467,-1419,485|Snidercroft Road=-176,-1758,-147,-1715,-116,-1619,-97,-1606,-73,-1607,182,-1678,355,-1710;355,-1710,419,-1717|Steeles Avenue West=-1104,-362,-1218,-333;-1646,-202,-1598,-212;-194,-646,-203,-643;953,-1000,1011,-1018,1021,-1031;1129,-1066,1142,-1062,1181,-1073;948,-1016,908,-1004,901,-993;1634,-1228,1684,-1238;1181,-1073,1233,-1090;1500,-1185,1487,-1189,1223,-1102;1519,-1191,1554,-1202;1233,-1090,1492,-1176,1500,-1185;1680,-1249,1640,-1237,1634,-1228;1021,-1031,1006,-1033,948,-1016;1684,-1238,1894,-1306;1021,-1031,1129,-1066;901,-993,913,-986,953,-1000;687,-923,879,-986;1176,-1087,1137,-1077,1129,-1066;1223,-1102,1176,-1087;681,-921,656,-921,601,-904;-1585,-230,-1598,-226;601,-904,588,-899;605,-885,663,-904,681,-921;-189,-632,591,-882;-1218,-333,-1462,-270;-1598,-212,-1585,-216;-894,-413,-735,-462;588,-899,-134,-666;-203,-643,-523,-546;-199,-630,-189,-632;-1598,-226,-1634,-214,-1646,-202;-1585,-216,-1283,-301;1821,-1298,1680,-1249;-1462,-270,-1585,-230;-517,-529,-476,-543;-578,-511,-565,-515;-476,-543,-426,-559;-338,-587,-199,-630;-1283,-301,-1212,-320;-1212,-320,-1138,-339;-1138,-339,-1015,-376;-1015,-376,-894,-413;-426,-559,-338,-587;-134,-666,-194,-646;-523,-546,-570,-531;-791,-461,-1022,-389;-1719,-175,-1646,-202;591,-882,605,-885;-565,-515,-517,-529;-733,-480,-791,-461;-570,-531,-733,-480;-722,-466,-607,-502;-735,-462,-722,-466;879,-986,901,-993;681,-921,687,-923;-607,-502,-578,-511;1594,-1215,1634,-1228;1579,-1210,1594,-1215;1554,-1202,1579,-1210;1500,-1185,1519,-1191;-1022,-389,-1104,-362|Stong Court=-1358,1275,-1285,1262,-1208,1269;-1135,1270,-1156,1276,-1208,1269|Supertest Road=2211,-370,1670,-209|TTC Parking Access=-1489,-656,-1392,-686,-1331,-714,-1314,-713,-1265,-690,-1231,-686,-1133,-772,-1090,-793,-1033,-804;-1519,-644,-1489,-656;-1489,-656,-1505,-654,-1522,-664|Tandem Road=917,-1114,948,-1016;917,-1114,902,-1153,889,-1169,834,-1207|Tangiers Road=1173,1441,1098,1035;962,650,948,642,906,654;1098,1035,1076,971,1053,939,1015,811;1015,811,1009,792;986,712,962,650;1009,792,986,712;846,670,804,673;906,654,878,662;878,662,846,670;806,684,838,678,846,670|The Chimneystack Road=578,-467,100,-318|The Colonnade=-105,54,-91,95,82,42;111,33,181,12|The Pond Road=-653,227,-578,253,-532,282,-491,322,-440,398,-412,421,-362,445,-317,453;-42,378,287,280;-672,221,-726,186,-752,149,-765,111;287,280,394,250;696,164,714,158;714,158,1106,38;394,250,408,246;408,246,696,164;-120,403,-52,381;-672,221,-653,227;-317,453,-273,451,-120,403;-52,381,-42,378|Thompson Road=-533,-21,-550,-84,-527,-100,-462,-121,-432,-122,-411,-70;-669,-177,-645,-156,-588,-174;-536,-93,-560,-170,-573,-177,-588,-174;-588,-174,-615,-172,-623,-191;-635,-158,-624,-167,-622,-179|Tobermory Drive=-640,1108,-596,1051,-564,983;-623,1433,-649,1371,-713,1296,-728,1247,-725,1199,-713,1167,-690,1143,-640,1108;-482,1574,-498,1531,-531,1485,-574,1452,-623,1433|Topcliff Avenue=-575,1897,-515,1873,-501,1833,-509,1805,-578,1693;-578,1693,-612,1613|Toro Road=1378,1375,1540,1326,1553,1297;951,1510,958,1507;958,1507,1002,1494;1002,1494,1316,1396;1316,1396,1378,1375|Troyer Avenue=-127,762,-169,628|University Street=-14,468,174,411;174,411,317,364|Vanier Lane=60,-201,-36,-162,-54,-138,-52,-118,-39,-111,60,-144,72,-171,60,-201;60,-201,130,-220;130,-220,235,-243,352,-279;352,-279,393,-292|Viceroy Road=2444,-1695,2364,-1660,2125,-1586,1647,-1425,1663,-1316;1663,-1316,1680,-1249|Villata Gardens=647,1379,693,1376,780,1326,845,1300|Wheatsheaf Crescent=-1963,1361,-1953,1400,-1878,1440,-1855,1472,-1687,1418,-1623,1404,-1623,1383,-1661,1288|Wildcat Road=1335,-607,853,-460,837,-431,864,-257|William Mclean Walkway=-468,113,-532,-87|Wilmont Drive=-1146,1504,-1101,1473,-1040,1456;-704,1508,-738,1471,-843,1397,-1040,1456|Winters Lane=2,-286,10,-256,110,-286|Yellowstone Street=-813,1863,-802,1793,-788,1776,-619,1717,-578,1693|York Boulevard=198,-9,240,-29,300,-80,333,-92;629,-199,587,-188;631,-189,645,-193;587,-188,402,-132;572,-170,631,-189;408,-115,473,-137;402,-132,326,-109;169,-100,-94,-16,-105,1,-96,33,-86,64,-70,73,198,-9;473,-137,572,-170;333,-92,408,-115;326,-109,313,-106;313,-106,266,-100,202,-108,169,-100|York Gate Boulevard=-1549,1740,-1582,1648,-1583,1616,-1573,1574,-1515,1474,-1508,1439,-1514,1375;-1514,1375,-1500,1329;-1407,1284,-1393,1282;-1500,1329,-1482,1313,-1430,1290;-1393,1282,-1369,1282,-1358,1275;-1358,1275,-1393,1282;-1430,1290,-1407,1284|York University Busway=408,246,512,559,630,770;986,712,1643,481,2392,244|stairs=633,-972,633,-972";

const CELL = 40, EXT = 2600, GN = Math.ceil(2 * EXT / CELL); // lookup grid: 40 m cells over the reachable world
const WIDE = 500;      // shapes wider than this (m) are scanned on every lookup instead of filling grid cells
const STREET_RANK = 150000; // a street only beats big areas and regions (rank is about m²)
const BUILDING_PAD = 7, GROUND_PAD = 2; // buildings are solid, so "at Green Library" has to include the ground around one
const MARGIN = 6;      // hysteresis: stay in a place until this far outside it
const DWELL = 500, LABEL_DWELL = 400; // ms inside a new place before it counts (passing through doesn't)
const COOLDOWN = 90000; // ms before the same place may announce again
const MIN_SHOW = 1500, BANNER_MS = 4000; // a new banner may cut in once the current one has shown this long
const TICK = 250, TELEPORT = 60; // ms between lookups; a jump this far between lookups is a teleport

function hullOf(P) {
  const q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const half = list => { const o = []; for (const p of list) { while (o.length > 1 && side(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  return [...half(q), ...half(q.reverse())].flat();
}
const ringOf = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(r[i] / 10, r[i + 1] / 10); return o; }; // map data is in decimetres
const pairs = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };

// Build every entry from the curated list and the map data, sorted most specific first.
function collect(data) {
  const out = [], taken = new Set(PLACES.map(p => p.n));
  const footprints = new Map(), grounds = new Map();
  for (const b of data.buildings) if (b.n) { if (!footprints.has(b.n)) footprints.set(b.n, []); footprints.get(b.n).push(ringOf(b.r[0])); }
  for (const list of Object.values(data.areas)) for (const a of list) if (a.n) { if (!grounds.has(a.n)) grounds.set(a.n, []); grounds.get(a.n).push(ringOf(a.r[0])); }
  const missing = [];
  const add = (e, kind, f) => out.push({ ...e, kind, f });
  for (const p of PLACES) {
    const e = { n: p.n, s: p.s ?? '', w: p.w ?? 0, i: !!p.i, r: !!p.r, tier: p.r ? 'region' : 'place' };
    if (p.p) add(e, 0, p.p);
    else if (p.c) add(e, 1, p.c);
    else if (p.l) add(e, 2, p.l);
    else if (p.a) { const g = grounds.get(p.a); if (!g) missing.push(p.a); else { for (const f of g) add(e, 0, f); taken.add(p.a); } }
    else if (p.b) {
      const fs = p.b.flatMap(n => { const f = footprints.get(n); if (!f) missing.push(n); return f ?? []; });
      if (p.b.length === 1 || p.eat) for (const n of p.b) taken.add(n);
      if (!fs.length) continue;
      if (p.hull) add(e, 0, hullOf(fs.flatMap(pairs))); else for (const f of fs) add(e, 0, f);
    }
  }
  for (const [n, fs] of footprints) if (!taken.has(n) && !HIDE.has(n)) for (const f of fs) add({ n, s: '', w: BUILDING_PAD, i: false, r: false, tier: 'building' }, 0, f);
  for (const [n, fs] of grounds) if (!taken.has(n) && !footprints.has(n)) for (const f of fs) add({ n, s: '', w: GROUND_PAD, i: false, r: false, tier: 'ground' }, 0, f);
  if (STREETS) for (const row of STREETS.split('|')) {
    const [n, lines] = row.split('='); if (taken.has(n)) continue;
    const w = /Courtyard|Plaza|Court$/.test(n) ? 12 : /Mall|Boulevard|Real|Campus Drive/.test(n) ? 10 : 7;
    for (const l of lines.split(';')) add({ n, s: '', w, i: false, r: false, tier: 'street' }, 2, l.split(',').map(Number));
  }
  for (const e of out) {
    const f = e.f; let a = 0;
    if (e.kind === 1) a = Math.PI * f[2] * f[2];
    else if (e.kind === 2) { for (let i = 2; i < f.length; i += 2) a += Math.hypot(f[i] - f[i - 2], f[i + 1] - f[i - 1]) * 2 * e.w; }
    else { let per = 0; const n = f.length; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { a += f[j] * f[i + 1] - f[i] * f[j + 1]; per += Math.hypot(f[i] - f[j], f[i + 1] - f[j + 1]); } a = Math.abs(a) / 2 + per * e.w; }
    e.rank = e.tier === 'street' ? Math.max(a, STREET_RANK) : a;
  }
  out.sort((a, b) => a.rank - b.rank);
  if (missing.length) console.warn('areas: names not in the map data', missing);
  return out;
}

// The lookup tables: flat arrays indexed by entry id (ids ascend from most to least specific).
function index(list) {
  const N = list.length;
  const kind = new Uint8Array(N), important = new Uint8Array(N), region = new Uint8Array(N), nameId = new Uint16Array(N);
  const pad = new Float32Array(N), x0 = new Float32Array(N), x1 = new Float32Array(N), z0 = new Float32Array(N), z1 = new Float32Array(N);
  const vs = new Uint32Array(N + 1);
  const names = [], nameOf = new Map(), subs = [];
  let total = 0; for (const e of list) total += e.f.length;
  const V = new Float32Array(total);
  const cells = Array.from({ length: GN * GN }, () => null), wide = [];
  const put = (id, ax, az, bx, bz) => {
    const ix0 = Math.max(0, Math.floor((ax + EXT) / CELL)), ix1 = Math.min(GN - 1, Math.floor((bx + EXT) / CELL));
    const iz0 = Math.max(0, Math.floor((az + EXT) / CELL)), iz1 = Math.min(GN - 1, Math.floor((bz + EXT) / CELL));
    for (let z = iz0; z <= iz1; z++) for (let x = ix0; x <= ix1; x++) {
      const c = cells[z * GN + x] ??= [];
      if (c[c.length - 1] !== id) c.push(id); // ids arrive ascending, so a repeat can only be the last one
    }
  };
  let at = 0;
  list.forEach((e, id) => {
    kind[id] = e.kind; important[id] = e.i ? 1 : 0; region[id] = e.r ? 1 : 0; pad[id] = e.w;
    if (!nameOf.has(e.n)) { nameOf.set(e.n, names.length); names.push(e.n); subs.push(e.s); }
    nameId[id] = nameOf.get(e.n);
    vs[id] = at; V.set(e.f, at); at += e.f.length;
    const grow = e.w + MARGIN;
    let ax, az, bx, bz;
    if (e.kind === 1) { const r = e.f[2] + MARGIN; ax = e.f[0] - r; bx = e.f[0] + r; az = e.f[1] - r; bz = e.f[1] + r; }
    else { ax = az = Infinity; bx = bz = -Infinity; for (let i = 0; i < e.f.length; i += 2) { ax = Math.min(ax, e.f[i]); bx = Math.max(bx, e.f[i]); az = Math.min(az, e.f[i + 1]); bz = Math.max(bz, e.f[i + 1]); } ax -= grow; bx += grow; az -= grow; bz += grow; }
    x0[id] = ax; x1[id] = bx; z0[id] = az; z1[id] = bz;
    if (e.kind === 2) for (let i = 2; i < e.f.length; i += 2) // a corridor fills only the cells along it
      put(id, Math.min(e.f[i - 2], e.f[i]) - grow, Math.min(e.f[i - 1], e.f[i + 1]) - grow, Math.max(e.f[i - 2], e.f[i]) + grow, Math.max(e.f[i - 1], e.f[i + 1]) + grow);
    else if (bx - ax > WIDE || bz - az > WIDE) wide.push(id);
    else put(id, ax, az, bx, bz);
  });
  vs[N] = at;
  const off = new Uint32Array(GN * GN + 1); let items = 0;
  for (let c = 0; c < GN * GN; c++) { off[c] = items; items += cells[c]?.length ?? 0; }
  off[GN * GN] = items;
  const ids = new Uint16Array(items);
  for (let c = 0; c < GN * GN; c++) if (cells[c]) ids.set(cells[c], off[c]);
  return { N, kind, important, region, nameId, pad, x0, x1, z0, z1, vs, V, off, ids, wide: Uint16Array.from(wide), names, subs, list };
}

export function areas(stanford, triton) {
  const tBuild = performance.now();
  const list = collect(stanford.data);
  const T = index(list);
  const buildMs = performance.now() - tBuild;
  const { kind, important, region, nameId, pad, x0, x1, z0, z1, vs, V, off, ids, wide, names, subs } = T;
  const fallbackName = names.length; names.push(FALLBACK); subs.push('');

  // Is (x, z) in entry id, grown by `extra` metres? No allocation.
  const inside = (id, x, z, extra) => {
    if (x < x0[id] - extra + MARGIN || x > x1[id] + extra - MARGIN || z < z0[id] - extra + MARGIN || z > z1[id] + extra - MARGIN) return false;
    const s = vs[id], e = vs[id + 1], k = kind[id];
    if (k === 1) { const dx = x - V[s], dz = z - V[s + 1], r = V[s + 2] + extra; return dx * dx + dz * dz <= r * r; }
    const reach = pad[id] + extra, r2 = reach * reach;
    let inPoly = false;
    for (let i = k === 2 ? s + 2 : s, j = k === 2 ? s : e - 2; i < e; j = i, i += 2) {
      const ax = V[j], az = V[j + 1], bx = V[i], bz = V[i + 1];
      if (r2 > 0) {
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
        let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + t * dx - x, qz = az + t * dz - z;
        if (qx * qx + qz * qz <= r2) return true;
      }
      if (k === 0 && (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax)) inPoly = !inPoly;
    }
    return inPoly;
  };

  // Hot path: fills hit* with the most specific entry of each kind (-1: none).
  let hitAny = -1, hitImp = -1, hitReg = -1;
  const consider = id => {
    if (hitAny >= 0 && (id > hitAny) && (hitImp >= 0 && id > hitImp) && (hitReg >= 0 && id > hitReg)) return;
    if (!inside(id, cx, cz, 0)) return;
    if (hitAny < 0 || id < hitAny) hitAny = id;
    if (important[id] && (hitImp < 0 || id < hitImp)) hitImp = id;
    if (region[id] && (hitReg < 0 || id < hitReg)) hitReg = id;
  };
  let cx = 0, cz = 0;
  const scan = (x, z) => {
    hitAny = hitImp = hitReg = -1; cx = x; cz = z;
    const gx = Math.floor((x + EXT) / CELL), gz = Math.floor((z + EXT) / CELL);
    if (gx >= 0 && gx < GN && gz >= 0 && gz < GN) { const c = gz * GN + gx; for (let i = off[c], e = off[c + 1]; i < e; i++) consider(ids[i]); }
    for (let i = 0; i < wide.length; i++) consider(wide[i]);
  };

  // ---- DOM
  const banner = document.createElement('div'); banner.className = 'area-banner'; banner.setAttribute('role', 'status');
  banner.innerHTML = '<div class="area-inner"><div class="area-name"></div></div>';
  const elName = banner.querySelector('.area-name');
  const here = document.createElement('div'); here.className = 'area-here'; here.innerHTML = '<b></b><span></span>';
  const hereName = here.firstChild, hereSub = here.lastChild;
  document.body.append(banner, here);

  const nameLastShown = new Float64Array(names.length).fill(-Infinity);
  let showing = false, shownAt = -Infinity, hideTimer = 0;
  banner.addEventListener('animationend', e => { if (e.animationName === 'area-show') { banner.classList.remove('show'); showing = false; } });
  const show = (name, now) => {
    clearTimeout(hideTimer); banner.classList.remove('out', 'show');
    elName.textContent = name;
    void banner.offsetWidth; // restart the CSS animation (only when a banner is announced)
    banner.classList.add('show'); showing = true; shownAt = now;
  };
  const dismiss = () => { // fade out early, when a teleport leaves the announced place behind
    if (!showing) return;
    banner.classList.add('out'); showing = false;
    hideTimer = setTimeout(() => banner.classList.remove('out', 'show'), 350);
  };

  // ---- tracking, with hysteresis
  const trackAny = { id: -1, cand: -1, since: 0 }, trackImp = { id: -1, cand: -1, since: 0 };
  const sameName = (a, b) => a === b || (a >= 0 && b >= 0 && nameId[a] === nameId[b]);
  // Returns true when the tracked place changed. A less specific candidate only takes over once we have really left.
  const settle = (tr, cand, x, z, now, dwell, instant) => {
    const cur = tr.id;
    if (sameName(cand, cur)) { tr.id = cand; tr.cand = -2; return false; }
    if (!instant && cur >= 0 && (cand < 0 || cand > cur) && inside(cur, x, z, MARGIN)) { tr.cand = -2; return false; }
    if (!instant) {
      if (!sameName(tr.cand, cand)) { tr.cand = cand; tr.since = now; return false; }
      if (now - tr.since < dwell) return false;
    }
    tr.id = cand; tr.cand = -2;
    return true;
  };
  let regionNow = -1, pendingBanner = -1;
  const label = id => id >= 0 ? names[nameId[id]] : FALLBACK;
  const writeHere = () => {
    const name = label(trackAny.id), reg = regionNow >= 0 ? names[nameId[regionNow]] : FALLBACK;
    hereName.textContent = name; hereSub.textContent = reg === name ? '' : reg;
  };

  let ready = false, lx = 0, lz = 0, lastMoved = -Infinity, lastTick = -Infinity, cost = 0, ticks = 0;
  const paused = () => !!triton.settings?.isOpen; // Settings open: hold the banner for later

  const tick = (now = performance.now()) => {
    const pos = stanford.pos; if (!pos || triton.title || document.getElementById('boot')) return; // not on the title screen: the flyover parks the player under each landmark, and those are not places they went
    const t0 = performance.now();
    const x = pos.x, z = pos.z;
    const first = !ready, jump = Math.hypot(x - lx, z - lz);
    if (jump > 0.3) lastMoved = now;
    const teleported = !first && jump > TELEPORT;
    lx = x; lz = z; ready = true;
    scan(x, z);
    const instant = first || teleported;
    if (hitReg !== regionNow) { regionNow = hitReg; writeHere(); }
    if (settle(trackAny, hitAny, x, z, now, LABEL_DWELL, instant) || first) writeHere();
    if (settle(trackImp, hitImp, x, z, now, DWELL, instant)) {
      pendingBanner = -1;
      const id = trackImp.id;
      if (id >= 0 && now - nameLastShown[nameId[id]] >= COOLDOWN) pendingBanner = id;
      if (id < 0 && teleported) dismiss();
    }
    const stop = paused(now);
    banner.classList.toggle('paused', stop);
    if (pendingBanner >= 0 && !stop && (teleported || !showing || now - shownAt >= MIN_SHOW)) {
      const id = pendingBanner; pendingBanner = -1;
      if (sameName(id, trackImp.id)) { nameLastShown[nameId[id]] = now; show(names[nameId[id]], now); }
    }
    cost += performance.now() - t0; ticks++;
  };
  const loop = now => { if (now - lastTick >= TICK) { lastTick = now; tick(now); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  const describe = id => id < 0 ? null : { name: names[nameId[id]], sub: subs[nameId[id]], tier: list[id].tier, important: !!important[id] };
  const counts = {}; for (const e of list) { const t = e.tier + (e.i ? '+banner' : ''); counts[t] = (counts[t] ?? 0) + 1; }
  const api = stanford.area = {
    // what is at this spot: the label, its region, and the important place that would announce (if any)
    at(x, z) { scan(x, z); return { name: label(hitAny), tier: hitAny < 0 ? 'fallback' : list[hitAny].tier, region: label(hitReg), important: describe(hitImp) }; },
    // force the banner (ignores cooldown): by place name, or any text
    announce(name) { show(name, performance.now()); return name; },
    here() { return { name: label(trackAny.id), important: trackImp.id >= 0 ? names[nameId[trackImp.id]] : null, region: label(regionNow) }; },
    tick, counts, names, entries: T.N, buildMs,
    grid: { cells: GN * GN, items: ids.length, wide: wide.length, maxCell: Math.max(...Array.from({ length: GN * GN }, (_, c) => off[c + 1] - off[c])) },
    get ms() { return ticks ? cost / ticks : 0; },
    banner, label: here,
    bench(n = 200000) { // ms per lookup, random points over the campus
      const pts = new Float32Array(4096); for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * 3000;
      const t0 = performance.now(); let s = 0;
      for (let i = 0; i < n; i++) { const j = (i * 2) & 4094; scan(pts[j], pts[j + 1]); s += hitAny; }
      return { msPerLookup: (performance.now() - t0) / n, sink: s };
    },
    coverage(step = 20, ext = 2400) { // share of the world per tier, and of the campus proper
      const c = {}; for (let z = -ext; z <= ext; z += step) for (let x = -ext; x <= ext; x += step) { scan(x, z); const t = hitAny < 0 ? 'fallback' : list[hitAny].tier; c[t] = (c[t] ?? 0) + 1; }
      return c;
    },
  };
  return api;
}
