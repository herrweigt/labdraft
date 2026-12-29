/* ---------- Stoffe: [Name, Formel, Zustand l/s/g, Farbe, übliche Form] ---------- */
const STOFFE = {};
`wasser|Wasser|H2O|l|#a9d6f2
kochsalzlsg|Kochsalzlösung|NaCl(aq)|l|#bfe0f2
hcl|Salzsäure|HCl(aq)|l|#cfe6ee
h2so4|Schwefelsäure|H2SO4(aq)|l|#d6e4e8
h2so4k|Schwefelsäure, konzentriert|H2SO4|l|#dfe6e4
essig|Essigsäure|CH3COOH(aq)|l|#dde9e4
naoh|Natronlauge|NaOH(aq)|l|#c9dff0
kalkwasser|Kalkwasser|Ca(OH)2(aq)|l|#dbe9ef
nh3aq|Ammoniaklösung|NH3(aq)|l|#cfe4f0
agno3|Silbernitratlösung|AgNO3(aq)|l|#dfe8ec
cuso4|Kupfersulfatlösung|CuSO4(aq)|l|#3f9be6
cucl2|Kupferchloridlösung|CuCl2(aq)|l|#3fbfae
fecl3|Eisen(III)-chloridlösung|FeCl3(aq)|l|#d99a2b
zni2aq|Zinkiodidlösung|ZnI2(aq)|l|#dcebf0
znso4|Zinksulfatlösung|ZnSO4(aq)|l|#d4e7f0
kiaq|Kaliumiodidlösung|KI(aq)|l|#dfe9ea
iodlsg|Iodlösung|I2(aq)|l|#9a4b1c
bromw|Bromwasser|Br2(aq)|l|#e08a2e
brom|Brom|Br2|l|#8a2a12
kmno4aq|Kaliumpermanganatlösung|KMnO4(aq)|l|#9c2a9e
ui_rot|Universalindikator (sauer)||l|#e4483b
ui_gruen|Universalindikator (neutral)||l|#5fb548
ui_blau|Universalindikator (alkalisch)||l|#3a57b8
phph|Phenolphthalein (alkalisch)||l|#ea5fa6
btb|Bromthymolblau (sauer)||l|#f0d23c
rotkohl|Rotkohlsaft||l|#8d4bb0
ethanol|Ethanol|C2H5OH|l|#dcebef
methanol|Methanol|CH3OH|l|#dcebef
aceton|Aceton|C3H6O|l|#e2edee
heptan|Heptan|C7H16|l|#efeed6
oel|Speiseöl||l|#f2d14e
rotwein|Rotwein||l|#8e1f3b
quecksilber|Quecksilber|Hg|l|#a9b0b8
mg|Magnesium|Mg|s|#c3c9cf|band
zn|Zink|Zn|s|#a7b2bd|granulat
fe|Eisen|Fe|s|#6f767e|pulver
cu|Kupfer|Cu|s|#c8713a|spaene
al|Aluminium|Al|s|#cfd5da|spaene
ag|Silber|Ag|s|#d6dadd|kristalle
au|Gold|Au|s|#e3b53a|blaettchen
pb|Blei|Pb|s|#7d858f|granulat
sn|Zinn|Sn|s|#bcc2c7|granulat
li|Lithium|Li|s|#c5c8cb|brocken
na|Natrium|Na|s|#d2d2cc|brocken
k|Kalium|K|s|#cbccd2|brocken
ca|Calcium|Ca|s|#cfcfc9|spaene
c|Kohlenstoff|C|s|#2e3135|pulver
kohle|Aktivkohle|C|s|#26282b|granulat
graphit|Graphit|C|s|#474b50|pulver
s|Schwefel|S|s|#f3dc3a|pulver
i2|Iod|I2|s|#4a3a5c|kristalle
prot|Roter Phosphor|P|s|#9b3324|pulver
nacl|Natriumchlorid|NaCl|s|#f7f7f5|kristalle
cuso4w|Kupfersulfat, wasserfrei|CuSO4|s|#eef1ee|pulver
cuso4b|Kupfersulfat-Pentahydrat|CuSO4·5H2O|s|#2f7fd6|kristalle
zni2|Zinkiodid|ZnI2|s|#f3f1ea|pulver
zns|Zinksulfid|ZnS|s|#f0efdf|pulver
fes|Eisensulfid|FeS|s|#4b4640|brocken
cu2s|Kupfer(I)-sulfid|Cu2S|s|#3b4250|brocken
cuo|Kupfer(II)-oxid|CuO|s|#26262a|pulver
fe2o3|Eisen(III)-oxid|Fe2O3|s|#a4482c|pulver
mgo|Magnesiumoxid|MgO|s|#f6f6f6|pulver
cao|Calciumoxid|CaO|s|#f2f1ec|brocken
al2o3|Aluminiumoxid|Al2O3|s|#f4f4f4|pulver
mno2|Mangandioxid (Braunstein)|MnO2|s|#38302b|pulver
ag2o|Silberoxid|Ag2O|s|#3e3431|pulver
hgo|Quecksilberoxid|HgO|s|#dd6a2a|pulver
agcl|Silberchlorid|AgCl|s|#ecebee|pulver
caco3|Calciumcarbonat (Kalk)|CaCO3|s|#f1efe8|pulver
marmor|Marmor|CaCO3|s|#e6e4de|brocken
nahco3|Natriumhydrogencarbonat|NaHCO3|s|#f7f7f7|pulver
caoh2|Calciumhydroxid|Ca(OH)2|s|#f3f3f0|pulver
naohs|Natriumhydroxid|NaOH|s|#f8f8f8|perlen
nh4cl|Ammoniumchlorid|NH4Cl|s|#f5f5f5|pulver
kmno4|Kaliumpermanganat|KMnO4|s|#4b1a55|kristalle
kno3|Kaliumnitrat|KNO3|s|#f5f5f2|kristalle
zucker|Zucker|C12H22O11|s|#fbfaf4|kristalle
staerke|Stärke||s|#faf8f0|pulver
sand|Sand|SiO2|s|#d9bd8a|pulver
siede|Siedesteinchen||s|#d8d4cc|brocken
eis|Eis|H2O|s|#d8eefa|brocken
wachs|Kerzenwachs||s|#f3ead2|brocken
glaswolle|Glaswolle||s|#e4eaed|wolle
stahlwolle|Eisenwolle|Fe|s|#7b828a|wolle
holz|Holz||s|#c99a5e|spaene
luft|Luft||g|#ffffff
o2|Sauerstoff|O2|g|#bcdcff
h2|Wasserstoff|H2|g|#ffd9d9
co2|Kohlenstoffdioxid|CO2|g|#d5d8dc
n2|Stickstoff|N2|g|#d6f0d8
cl2|Chlor|Cl2|g|#d7e05a
no2|Stickstoffdioxid|NO2|g|#b5622a
br2g|Bromdampf|Br2|g|#c7672a
i2g|Ioddampf|I2|g|#a05fc4
nh3|Ammoniak|NH3|g|#cfe3ff
hclg|Chlorwasserstoff|HCl|g|#eef0e4
so2|Schwefeldioxid|SO2|g|#f3efb8
ch4|Methan|CH4|g|#ffe9c2
dampf|Wasserdampf|H2O|g|#e3edf3`.split('\n').forEach(z => {
  const [id, n, f, z2, c, form] = z.split('|');
  STOFFE[id] = { n, f, z: z2, c, form };
});
const FORMEN = { pulver: 'Pulver', granulat: 'Granulat / Körner', perlen: 'Perlen / Plätzchen', brocken: 'Brocken / Stücke', spaene: 'Späne', kristalle: 'Kristalle', blaettchen: 'Blättchen', wolle: 'Wolle' };
const GHS_NAMEN = { 1: 'Explosiv', 2: 'Entzündbar', 3: 'Brandfördernd', 4: 'Gase unter Druck', 5: 'Ätzend', 6: 'Giftig', 7: 'Reizend', 8: 'Gesundheitsgefahr', 9: 'Umweltgefährlich' };
