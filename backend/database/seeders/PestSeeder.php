<?php

namespace Database\Seeders;

use App\Models\Pest;
use App\Models\Recommendation;
use Illuminate\Database\Seeder;

class PestSeeder extends Seeder
{
    public function run(): void
    {
        $pests = [
            [
                'name' => 'healthy', 'local_name' => 'Malusog', 'type' => 'healthy',
                'description' => 'Walang nakitang peste o sakit.',
                'symptoms' => null, 'cultural' => null, 'biological' => null,
            ],
            [
                'name' => 'fruit_shoot_borer', 'local_name' => 'Fruit and shoot borer', 'type' => 'pest',
                'description' => 'Uod na pumapasok sa bunga at dulo ng sanga.',
                'symptoms' => 'Butas sa bunga, may dumi ng uod, nalalantang dulo ng sanga.',
                'cultural' => 'Putulin at sirain (ibaon o sunugin) ang nalantang dulo ng sanga at mga bungang may butas. Anihin nang regular. Mag-crop rotation sa pananim na hindi solanaceous.',
                'biological' => 'Maglagay ng pheromone traps. Gumamit ng neem-based na spray.',
                'physical' => 'Maglagay ng pheromone at light traps. Kolektahin at sirain ang mga bungang may butas. Balutin ng mesh bag ang mga malusog na bunga.',
            ],
            [
                'name' => 'aphids', 'local_name' => 'Aphids', 'type' => 'pest',
                'description' => 'Maliliit na insekto na sumisipsip ng katas ng halaman.',
                'symptoms' => 'Kumpol ng maliliit na insekto, kulot at naninilaw na dahon.',
                'cultural' => 'Alisin ang mga dahong may kumpol ng aphids. Iwasan ang sobrang nitrogen na pataba.',
                'biological' => 'Sabon-tubig (insecticidal soap) o neem-based na spray. Protektahan ang ladybug at iba pang natural na kaaway.',
                'physical' => 'Bugawin ng malakas na agos ng tubig sa ilalim ng dahon. Maglagay ng dilaw na sticky traps. Takpan ng row cover ang mga punla.',
            ],
            [
                'name' => 'whiteflies', 'local_name' => 'Whiteflies', 'type' => 'pest',
                'description' => 'Maliliit na puting langaw sa ilalim ng dahon.',
                'symptoms' => 'Puting langaw na lumilipad kapag ginalaw ang halaman, malagkit na dahon.',
                'cultural' => 'Alisin ang mga damo sa paligid. Tanggalin ang matinding apektadong dahon.',
                'biological' => 'Dilaw na sticky traps. Neem o insecticidal soap sa ilalim ng dahon.',
                'physical' => 'Maglagay ng fine mesh net sa paligid ng taniman. Ihiwalay ang bagong tanim sa apektadong halaman.',
            ],
            [
                'name' => 'leafhopper', 'local_name' => 'Leafhopper', 'type' => 'pest',
                'description' => 'Insektong tumatalon na sumisipsip ng katas ng dahon.',
                'symptoms' => 'Naninilaw at kumukulot na gilid ng dahon, parang nasunog (hopperburn).',
                'cultural' => 'Panatilihing malinis ang taniman at alisin ang mga damo. Tanggalin ang matinding apektadong dahon.',
                'biological' => 'Neem-based na spray at sticky traps.',
                'physical' => 'Takpan ng fine net ang mga punla. Ihiwalay ang apektadong halaman at linisin ang paligid ng damo.',
            ],
            [
                'name' => 'flea_beetle', 'local_name' => 'Flea beetle', 'type' => 'pest',
                'description' => 'Maliliit na salagubang na kumakain ng dahon.',
                'symptoms' => 'Maliliit na bilog na butas sa dahon.',
                'cultural' => 'Alisin ang mga damong tinitirhan ng peste. Mag-crop rotation. Takpan ang mga punla kung maaari.',
                'biological' => 'Neem-based na spray.',
                'physical' => 'Takpan ang mga punla ng row cover o fine net. Magmulch para hindi tumalsik ang lupa sa dahon.',
            ],
            [
                'name' => 'leaf_spot', 'local_name' => 'Batik sa dahon', 'type' => 'disease',
                'description' => 'Sakit sa dahon na dulot ng fungus o bacteria.',
                'symptoms' => 'Kayumanggi o itim na batik sa dahon na lumalaki at nagdudugtong.',
                'cultural' => 'Alisin at sirain ang may batik na dahon. Iwasang basain ang ibabaw ng dahon kapag nagdidilig. Bigyan ng sapat na pagitan ang mga halaman para umagos ang hangin.',
                'biological' => 'Gumamit ng malusog na punla. Magtanong sa Municipal Agriculture Office kung may magagamit na biological control (hal. Trichoderma).',
                'physical' => 'Alisin at ihiwalay ang mga dahong may batik. Magmulch para hindi tumalsik ang lupa sa dahon at panatilihing tuyo ang ibabaw nito.',
            ],
            // 'other_defect' ay inalis sa AI model (hiling ng adviser). Hindi ito binubura sa
            // database para manatiling buo ang mga lumang scan na nakaturo rito.

            // ---- Mga bagong peste (AI retraining, 19 classes) ----
            [
                'name' => 'epilachna_beetle', 'local_name' => 'Epilachna beetle', 'type' => 'pest',
                'description' => 'Salagubang na kamukha ng ladybug (may 28 itim na batik) na kumakain ng dahon. Ang larva ay dilaw at mabalahibo.',
                'symptoms' => 'Kinayod na dahon na parang lambat o hagdan-hagdang guhit, natutuyo at nalalagas na dahon.',
                'cultural' => 'Pulutin at sirain ang mga salagubang, larva, at dilaw na kumpol ng itlog sa ilalim ng dahon. Alisin ang mga damo at ligaw na halamang kauri ng talong sa paligid.',
                'biological' => 'Neem-based na spray sa batang larva. Protektahan ang mga natural na kaaway (maliliit na wasp na pumaparasito sa larva).',
                'physical' => 'Alugin ang halaman sa ibabaw ng balde na may sabon-tubig para mahulog at mamatay ang mga salagubang. Gawin ito sa umaga.',
            ],
            [
                'name' => 'melon_thrips', 'local_name' => 'Thrips', 'type' => 'pest',
                'description' => 'Napakaliit at payat na dilaw na insekto na kumakayod at sumisipsip sa dahon at bunga. Puwede rin itong magdala ng virus.',
                'symptoms' => 'Pilak o kayumangging guhit sa dahon, kulot na batang dahon, at magaspang o may peklat na balat ng bunga malapit sa takip nito.',
                'cultural' => 'Alisin ang mga damo sa loob at paligid ng taniman. Huwag magtanim katabi ng apektadong ampalaya, pipino, o kalabasa. Tanggalin ang lubhang apektadong dahon at bunga.',
                'biological' => 'Neem-based na spray o Beauveria bassiana sa ilalim ng dahon. Protektahan ang mga mandaragit na insekto (hal. minute pirate bug).',
                'physical' => 'Maglagay ng asul na sticky traps (mas naaakit ang thrips sa asul). Gumamit ng silver o reflective na mulch.',
            ],
            [
                'name' => 'spider_mite', 'local_name' => 'Spider mite', 'type' => 'pest',
                'description' => 'Napakaliit na hanip (hindi insekto) na nakatira sa ilalim ng dahon. Dumarami nang mabilis kapag mainit at tuyo ang panahon.',
                'symptoms' => 'Maliliit na dilaw o puting tuldok sa dahon, manipis na sapot sa ilalim nito, at nagiging kayumanggi at natutuyong dahon.',
                'cultural' => 'Diligan nang sapat ang halaman lalo na sa tag-init. Alisin ang lubhang apektadong dahon. Iwasan ang malalakas na insecticide na pumapatay sa mga kaaway ng mite.',
                'biological' => 'Sabon-tubig (insecticidal soap) o neem oil sa ilalim ng dahon. Protektahan ang predatory mites at ladybug.',
                'physical' => 'Bugawin ng malakas na agos ng tubig ang ilalim ng dahon kada 2–3 araw.',
                'chemical' => [
                    'moderate' => 'Kung kailangan, miticide (acaricide) ang gamitin, hindi karaniwang insecticide. Kumonsulta sa Municipal Agriculture Office para sa produktong rehistrado sa FPA at sundin ang label.',
                    'high' => 'Kung kailangan, miticide (acaricide) ang gamitin, hindi karaniwang insecticide. Kumonsulta sa Municipal Agriculture Office para sa produktong rehistrado sa FPA at sundin ang label.',
                ],
            ],
            [
                'name' => 'tobacco_caterpillar', 'local_name' => 'Harabas (tobacco caterpillar)', 'type' => 'pest',
                'description' => 'Uod (Spodoptera) na kumakain ng dahon, karaniwang sa gabi. Sama-sama ang mga batang uod sa ilalim ng dahon.',
                'symptoms' => 'Dahong kinayod hanggang manipis, malalaking butas, at nakalbong sanga kapag marami.',
                'cultural' => 'Pulutin at sirain ang kumpol ng itlog (may balahibong kulay-kape) at ang mga batang uod na magkakasama. Araruhin ang lupa bago magtanim para lumabas ang mga pupa.',
                'biological' => 'Bacillus thuringiensis (Bt) o SlNPV spray sa batang uod. Protektahan ang mga ibon at wasp na kumakain sa uod.',
                'physical' => 'Pulutin ang mga uod sa gabi o madaling-araw. Maglagay ng light trap o pheromone trap.',
            ],

            // ---- Mga bagong sakit ----
            [
                'name' => 'fruit_rot', 'local_name' => 'Pagkabulok ng bunga', 'type' => 'disease',
                'description' => 'Pagkabulok ng bunga na dulot ng fungus, lalo na kapag maulan o may sugat ang bunga.',
                'symptoms' => 'Basang lubog na batik sa bunga na lumalaki, nagiging kayumanggi o itim, at minsan may puti o itim na amag.',
                'cultural' => 'Pitasin at ibaon o sunugin ang mga bulok na bunga, huwag iwan sa taniman. Anihin sa tamang oras. Ayusin ang drainage at bigyan ng sapat na pagitan ang mga halaman.',
                'biological' => 'Maglagay ng Trichoderma sa lupa ayon sa payo ng technician.',
                'physical' => 'Magmulch para hindi dumikit sa lupa ang bunga. Iwasang masugatan ang bunga kapag nag-aani o nagbubunot ng damo.',
            ],
            [
                'name' => 'mosaic_virus', 'local_name' => 'Mosaic virus', 'type' => 'disease',
                'description' => 'Sakit na dulot ng virus. Kumakalat sa pamamagitan ng aphids at ng kamay o kagamitang nahawakan ang may sakit na halaman.',
                'symptoms' => 'Halo-halong mapusyaw at madilim na berde (mosaic) sa dahon, kulot o deformed na dahon, at bansot na halaman.',
                'cultural' => 'Bunutin at sirain ang may sakit na halaman. Maghugas ng kamay at kagamitan bago humawak ng ibang halaman. Gumamit ng malusog na punla at alisin ang mga damo.',
                'biological' => 'Kontrolin ang aphids na nagdadala ng virus (neem o sabon-tubig). Protektahan ang mga natural na kaaway nila.',
                'physical' => 'Takpan ng fine net ang mga punla. Maglagay ng dilaw na sticky traps para sa aphids.',
                'chemical' => [
                    'low' => 'Walang kemikal na nakagagamot ng virus. Bunutin ang may sakit na halaman at kontrolin ang mga insektong nagdadala nito.',
                    'moderate' => 'Walang kemikal na nakagagamot ng virus. Kung marami ang aphids, kumonsulta sa Municipal Agriculture Office para sa angkop na kontrol ng insekto.',
                    'high' => 'Walang kemikal na nakagagamot ng virus. Kung marami ang aphids, kumonsulta sa Municipal Agriculture Office para sa angkop na kontrol ng insekto.',
                ],
            ],
            [
                'name' => 'phomopsis_blight', 'local_name' => 'Phomopsis blight', 'type' => 'disease',
                'description' => 'Sakit na dulot ng fungus (Phomopsis vexans) na tumatama sa punla, dahon, tangkay, at bunga. Dala ito ng buto.',
                'symptoms' => 'Bilog na kayumangging batik sa dahon na may mapusyaw na gitna at maliliit na itim na tuldok, sugat sa tangkay, at lubog na bulok sa bunga.',
                'cultural' => 'Gumamit ng malinis o treated na buto. Alisin at sirain ang may sakit na bahagi at mga tirang halaman pagkatapos ng ani. Mag-crop rotation nang 2–3 taon.',
                'biological' => 'Seed treatment o soil application ng Trichoderma ayon sa payo ng technician.',
                'physical' => 'Bigyan ng sapat na pagitan ang halaman para mabilis matuyo ang dahon. Magmulch para hindi tumalsik ang lupa sa dahon.',
            ],
            [
                'name' => 'wilt', 'local_name' => 'Pagkalanta (wilt)', 'type' => 'disease',
                'description' => 'Biglang pagkalanta dahil sa bacteria o fungus sa lupa na bumabara sa daluyan ng tubig sa loob ng tangkay.',
                'symptoms' => 'Biglang nalalanta ang buong halaman kahit berde pa ang dahon. Kayumanggi ang loob ng tangkay kapag hiniwa.',
                'cultural' => 'Bunutin agad ang nalantang halaman kasama ang lupa sa ugat at ilayo sa taniman. Mag-crop rotation sa mais o palay. Gumamit ng resistant na variety o grafted na punla. Iwasan ang pagbabad ng tubig.',
                'biological' => 'Dagdagan ng compost ang lupa at gumamit ng Trichoderma o Bacillus ayon sa payo ng technician.',
                'physical' => 'Iwasang masugatan ang ugat kapag nagbubungkal. Linisin ang kagamitang ginamit sa may sakit na halaman.',
                'chemical' => [
                    'low' => 'Walang epektibong kemikal laban sa bacterial wilt. Alisin ang may sakit na halaman at pigilan ang pagkalat.',
                    'moderate' => 'Walang epektibong kemikal laban sa bacterial wilt. Kumonsulta sa Municipal Agriculture Office tungkol sa pamamahala ng lupa at resistant na variety.',
                    'high' => 'Walang epektibong kemikal laban sa bacterial wilt. Kumonsulta sa Municipal Agriculture Office tungkol sa pamamahala ng lupa at resistant na variety.',
                ],
            ],
            [
                'name' => 'little_leaf', 'local_name' => 'Little leaf', 'type' => 'disease',
                'description' => 'Sakit na dulot ng phytoplasma at dinadala ng leafhopper. Walang gamot kapag nahawa na ang halaman.',
                'symptoms' => 'Napakaliliit at makikitid na dahon, siksik at parang walis na halaman, at halos walang bulaklak o bunga.',
                'cultural' => 'Bunutin at sirain agad ang may sakit na halaman para hindi kumalat. Alisin ang mga damong tinitirhan ng leafhopper. Gumamit ng malusog na punla.',
                'biological' => 'Kontrolin ang leafhopper na nagdadala ng sakit gamit ang neem-based na spray.',
                'physical' => 'Takpan ng fine net ang mga punla. Maglagay ng sticky traps para sa leafhopper.',
                'chemical' => [
                    'low' => 'Walang kemikal na nakagagamot ng little leaf. Bunutin ang may sakit na halaman at kontrolin ang leafhopper.',
                    'moderate' => 'Walang kemikal na nakagagamot ng little leaf. Kung marami ang leafhopper, kumonsulta sa Municipal Agriculture Office para sa angkop na kontrol ng insekto.',
                    'high' => 'Walang kemikal na nakagagamot ng little leaf. Kung marami ang leafhopper, kumonsulta sa Municipal Agriculture Office para sa angkop na kontrol ng insekto.',
                ],
            ],
            [
                'name' => 'powdery_mildew', 'local_name' => 'Powdery mildew', 'type' => 'disease',
                'description' => 'Sakit na dulot ng fungus na parang pulbos sa dahon. Karaniwan kapag tuyo ang hangin pero mahalumigmig sa gabi.',
                'symptoms' => 'Puting parang pulbos na tagpi sa dahon na lumalaki, naninilaw at natutuyong dahon.',
                'cultural' => 'Alisin ang lubhang apektadong dahon. Bigyan ng sapat na pagitan ang halaman para umagos ang hangin. Iwasan ang sobrang nitrogen na pataba.',
                'biological' => 'Potassium bicarbonate (baking soda) o neem oil na spray ayon sa payo ng technician.',
                'physical' => 'Tanggalin at ihiwalay ang mga dahong may pulbos. Diligan ang lupa, hindi ang dahon.',
            ],
            [
                'name' => 'bacterial_leaf_spot', 'local_name' => 'Bacterial leaf spot', 'type' => 'disease',
                'description' => 'Batik sa dahon na dulot ng bacteria. Kumakalat sa tilamsik ng tubig at ulan.',
                'symptoms' => 'Maliliit na basang batik na nagiging kayumanggi o itim, kadalasang may dilaw na gilid, at minsan butas sa dahon.',
                'cultural' => 'Gumamit ng malinis na buto at punla. Iwasang basain ang dahon kapag nagdidilig at huwag galawin ang halaman kapag basa. Alisin ang may batik na dahon at mag-crop rotation.',
                'biological' => 'Magtanong sa Municipal Agriculture Office kung may magagamit na biological control (hal. Bacillus).',
                'physical' => 'Magmulch para hindi tumalsik ang lupa sa dahon. Linisin ang kagamitan pagkatapos gamitin sa may sakit na halaman.',
                'chemical' => [
                    'moderate' => 'Kumonsulta sa Municipal Agriculture Office para sa copper-based na bactericide na rehistrado sa FPA. Sundin ang label.',
                    'high' => 'Kumonsulta sa Municipal Agriculture Office para sa copper-based na bactericide na rehistrado sa FPA. Sundin ang label.',
                ],
            ],
            [
                'name' => 'bacterial_blight', 'local_name' => 'Bacterial blight', 'type' => 'disease',
                'description' => 'Sakit na dulot ng bacteria na mabilis kumalat sa dahon kapag maulan at mainit.',
                'symptoms' => 'Malalaking kayumanggi o itim na bahagi sa dahon na may basang gilid, natutuyo at nalalagas na dahon.',
                'cultural' => 'Alisin at sirain ang apektadong dahon at mga tirang halaman. Iwasang basain ang dahon kapag nagdidilig. Mag-crop rotation sa halamang hindi kauri ng talong.',
                'biological' => 'Magtanong sa Municipal Agriculture Office kung may magagamit na biological control (hal. Bacillus).',
                'physical' => 'Bigyan ng sapat na pagitan ang halaman at magmulch. Linisin ang kagamitan pagkatapos gamitin sa may sakit na halaman.',
                'chemical' => [
                    'moderate' => 'Kumonsulta sa Municipal Agriculture Office para sa copper-based na bactericide na rehistrado sa FPA. Sundin ang label.',
                    'high' => 'Kumonsulta sa Municipal Agriculture Office para sa copper-based na bactericide na rehistrado sa FPA. Sundin ang label.',
                ],
            ],
        ];

        $actions = [
            'low' => 'Maagang yugto: bantayan ang taniman kada 2–3 araw at gawin ang mga hakbang sa ibaba.',
            'moderate' => 'Katamtamang pinsala: gawin agad ang mga hakbang at suriin ang kalapit na halaman.',
            'high' => 'Malubhang pinsala: alisin ang apektadong bahagi at kumonsulta agad sa agricultural technician.',
        ];

        $chemical = [
            'low' => 'Hindi pa kailangan ng kemikal. Unahin ang cultural at biological na paraan.',
            'moderate' => 'Kumonsulta sa Municipal Agriculture Office para sa pestisidyong rehistrado sa FPA at angkop sa problemang ito. Sundin ang label.',
            'high' => 'Kumonsulta sa Municipal Agriculture Office para sa pestisidyong rehistrado sa FPA at angkop sa problemang ito. Sundin ang label.',
        ];

        $safety = 'Magsuot ng guwantes at maskara kapag nag-i-spray. Sundin ang pre-harvest interval sa label. Ang payong ito ay gabay lamang at hindi kapalit ng agricultural technician.';

        foreach ($pests as $p) {
            $pest = Pest::updateOrCreate(
                ['name' => $p['name']],
                [
                    'local_name' => $p['local_name'],
                    'type' => $p['type'],
                    'description' => $p['description'],
                    'symptoms' => $p['symptoms'],
                ]
            );

            if ($p['type'] === 'healthy') {
                continue;
            }

            foreach (['low', 'moderate', 'high'] as $sev) {
                Recommendation::updateOrCreate(
                    ['pest_id' => $pest->id, 'severity' => $sev],
                    [
                        'cultural_control' => $actions[$sev] . ' ' . $p['cultural'],
                        'physical_control' => $p['physical'],
                        'biological_control' => $p['biological'],
                        // Sariling payo para sa ilang class (hal. virus: walang kemikal na gamot)
                        'chemical_option' => $p['chemical'][$sev] ?? $chemical[$sev],
                        'safety_notes' => $safety,
                    ]
                );
            }
        }
    }
}