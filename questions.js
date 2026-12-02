/*
 * SOUNDS & ANSWERS  —  >>> EDIT THIS FILE TO ADD YOUR OWN CONTENT <<<
 *
 * One array per generation id (ids come from generations.js).
 * Each entry is ONE SOUND and its answer:
 *
 *   { answer: 'Rotary phone',            // shown to the host under the sound button and in the turn summary
 *     sound:  'silent-phone.mp3',         // OPTIONAL: audio file or full https:// URL
 *     start:  12 }                       // OPTIONAL: seconds into the file where the 5 s clip begins
 *
 * Every player turn plays THREE sounds, so each turn draws three different entries from the era's list
 * (shuffled). If `sound` is omitted (as in the placeholders below) the default sound-1/2/3 files from
 * config.js are used for the first/second/third sound slot.
 *
 * Add as many entries as you like — the more you add, the less often sounds repeat. If a game needs more
 * sounds than you have entries, the list is reshuffled and reused. (The old `hint` field is no longer used.)
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  // Real archival recordings (see sounds-master-database.json for sources, licences and notes).
  // Links are streamed from the archive; if one fails to load the built-in placeholder tone plays instead.
  NTE.QUESTIONS = {
    silent: [
      { answer: "Chamberlain declares war on Germany (BBC)", sound: "https://archive.org/download/WWII_News_1939/1939-09-03_BBC_Prime_Minister_Chamberlain_Declares_War_On_Germany.mp3", start: 0 },
      { answer: "King George VI addresses the nation (excerpt)", sound: "https://archive.org/download/WWII_News_1939/1939-09-03_BBC_King_George_VI_Addresses_The_Nation_Excerpts_2.ogg", start: 0 },
      { answer: "Murrow: London before the war", sound: "https://archive.org/download/WWII_News_1939/390828_London_Before_War_Murrow.mp3", start: 0 },
      { answer: "H.V. Kaltenborn on the eve of war", sound: "https://archive.org/download/WWII_News_1939/1939-08-27_CBS_HV_Kaltenborn_Reports_On_The_Eve_Of_War.mp3", start: 0 },
      { answer: "William Shirer reports from Berlin", sound: "https://archive.org/download/WWII_News_1939/1939-09-07_CBS_William_L_Shirer_In_Berlin.mp3", start: 0 },
      { answer: "Princess Elizabeth, Children's Hour (age 13)", sound: "https://archive.org/download/WWII_News_1939/1939-10-13_BBC_Childrens_Hour_Broadcast_By_Princess_Elizabeth.ogg", start: 0 },
      { answer: "BBC gas mask drill", sound: "https://archive.org/download/WWII_News_1939/1939-03-08_BBC_Gas_Mask_Drill.ogg", start: 0 },
      { answer: "Churchill: The sinking of the Graf Spee", sound: "https://archive.org/download/WWII_News_1939/1939-12-18_BBC_Winston_Churchill_-_The_Sinking_Of_The_Graf_Spee.mp3", start: 0 },
      { answer: "Churchill: The first month of the war", sound: "https://archive.org/download/WWII_News_1939/1939-10-01_BBC_Winston_Churchill_-_The_First_Month_of_the_War.mp3", start: 0 },
      { answer: "Lord Haw-Haw: Germany calling sign-on", sound: "https://archive.org/download/WWII_News_1939/1939-xx-xx_RSH_Lord_Haw_Haw_-_Germany_Calling_Sign_On.ogg", start: 0 },
      { answer: "Truman announces German surrender (V-E Day)", sound: "https://catalog.archives.gov/medialz/presidential-libraries/truman/sound-recordings/sound_recordings_files/germanysurrender.mp3", start: 0 },
      { answer: "FDR death: CBS coverage", sound: "https://archive.org/download/1945RadioNews/1945-04-12-CBS-Don-Fisher-Coverage-Following-FDRs-Death.ogg", start: 0 },
      { answer: "Hiroshima atomic bomb news bulletin", sound: "https://archive.org/download/1945RadioNews/1945-08-06-Atomic-Bomb-Destroys-Hiroshima.ogg", start: 0 },
      { answer: "BBC: Adolf Hitler is dead", sound: "https://archive.org/download/1945RadioNews/1945-05-01-BBC-Adolf-Hitler-Is-Dead.ogg", start: 0 },
      { answer: "In the Mood - Glenn Miller and his Orchestra", sound: "https://archive.org/download/78_in-the-mood_glenn-miller-and-his-orchestra-johnson-dash-hawkins_gbia0020402/04%20-%20In%20the%20Mood%20-%20Glenn%20Miller%20and%20his%20Orchestra.mp3", start: 0 },
      { answer: "Over the Rainbow - Judy Garland", sound: "https://archive.org/download/78_over-the-rainbow_judy-garland-victor-young-and-his-orchestra-harold-arlen-e.-y.-har_gbia0004863a/Over%20The%20Rainbow%20-%20Judy%20Garland%20-%20Victor%20Young%20and%20his%20Orchestra-restored.mp3", start: 0 },
      { answer: "War of the Worlds - Mercury Theatre on the Air", sound: "https://www.worldradiohistory.com/GOLDTIME-RADIO/uploads/1/0/7/4/10748369/mercury_theater__10-30-38.mp3", start: 0 },
    ],
    boomers: [
      { answer: "Sputnik 1 beeps", sound: "http://nssdc.gsfc.nasa.gov/sound/sputnik.wav", start: 0 },
      { answer: "Apollo 11 landing (KSC WAV)", sound: "http://science.ksc.nasa.gov/history/apollo/apollo-11/sounds/a11lndng.wav", start: 0 },
      { answer: "Apollo 11 plaque message", sound: "https://nssdc.gsfc.nasa.gov/planetary/sound/apollo_11_plaque.wav", start: 0 },
      { answer: "Nixon's call to the Apollo 11 astronauts", sound: "https://nssdc.gsfc.nasa.gov/planetary/sound/apollo_11_nixon.wav", start: 0 },
      { answer: "'Houston, we've had a problem.' (Apollo 13)", sound: "https://nssdc.gsfc.nasa.gov/planetary/sound/apollo_13_problem.wav", start: 0 },
      { answer: "Armstrong 'one small step' (Wikimedia Commons)", sound: "http://science.ksc.nasa.gov/history/apollo/apollo-11/sounds/a11step.wav", start: 0 },
      { answer: "Mercury-Atlas 6 / Friendship 7 - John Glenn flight audio", sound: "https://archive.org/download/Mercury6/John-Glenn-Jr_Friendship-7_02-20-1962.mp3", start: 0 },
      { answer: "Freedom 7 full flight audio (Alan Shepard)", sound: "https://archive.org/download/Mercury6/Full-Flight-Freedom-7.mp3", start: 0 },
    ],
    genx: [
      { answer: "\"Houston, we've had a problem\" (Apollo 13)", sound: "https://nssdc.gsfc.nasa.gov/planetary/sound/apollo_13_problem.wav", start: 0 },
      { answer: "Apollo 11 plaque reading on the Moon", sound: "https://nssdc.gsfc.nasa.gov/planetary/sound/apollo_11_plaque.wav", start: 0 },
      { answer: "President Nixon's phone call to the Apollo 11 astronauts", sound: "https://nssdc.gsfc.nasa.gov/planetary/sound/apollo_11_nixon.wav", start: 0 },
      { answer: "Apollo 11 lunar landing (descent audio)", sound: "http://science.ksc.nasa.gov/history/apollo/apollo-11/sounds/a11lndng.wav", start: 0 },
    ],
    millennials: [
      { answer: "Windows 95 startup sound", sound: "https://www.winhistory.de/more/winstart/ogg/win95.ogg", start: 0 },
      { answer: "Windows 3.1 startup (tada.wav)", sound: "https://www.winhistory.de/more/winstart/ogg/win31.ogg", start: 0 },
      { answer: "Dial-up modem V.22bis 2400bps handshake", sound: "https://archive.goughlui.com/legacy/soundofmodems/v22b-2400bps.mp3", start: 0 },
      { answer: "Dial-up modem V.32bis 14.4k handshake", sound: "https://archive.goughlui.com/legacy/soundofmodems/v32b-14400bps.mp3", start: 0 },
      { answer: "Dial-up modem V.34 33.6k handshake", sound: "https://archive.goughlui.com/legacy/soundofmodems/v34-33600bps.mp3", start: 0 },
      { answer: "Dial-up modem V.90 56k handshake", sound: "https://archive.goughlui.com/legacy/soundofmodems/v90-rockwellconexant.mp3", start: 0 },
      { answer: "Fax machine handshake (V.17 14400bps)", sound: "https://archive.goughlui.com/legacy/soundofmodems/v17-14400bpsfax.mp3", start: 0 },
      { answer: "STS-1 'We're Going to Dust it Off First' (first Space Shuttle)", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/581097main_STS-1_Dust-it-Off.mp3", start: 0 },
      { answer: "STS-41D Space Shuttle Discovery liftoff", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/640393main_STS-41D_Liftoff.mp3", start: 0 },
      { answer: "STS-26 Space Shuttle liftoff (return to flight)", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/640392main_STS-26_Liftoff.mp3", start: 0 },
      { answer: "Reagan Challenger address (Jan 28, 1986)", sound: "https://archive.org/download/STS-51L/590-AAG_STS-51L_Reagan_Speech.mp3", start: 0 },
    ],
    genz: [
      { answer: "Space Shuttle STS-135 launch commentary", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/577774main_STS-135Launchringtone-v2.mp3", start: 0 },
      { answer: "STS-135 Countdown to Launch", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/590318main_ringtone_135_launch.mp3", start: 0 },
      { answer: "STS-135 landing: commander comments", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/590196main_ringtone_135_landingCommanderComments.mp3", start: 0 },
      { answer: "STS-131 Sound of Launch", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/590189main_ringtone_131_launchNats.mp3", start: 0 },
      { answer: "STS-132 Shuttle landing gear drop", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/590327main_ringtone_landingGearDrop.mp3", start: 0 },
      { answer: "Atlas V launch of Solar Dynamics Observatory", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/590329main_ringtone_SDO_launchNats.mp3", start: 0 },
      { answer: "Cassini: sound of Enceladus", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/584796main_enceladus.mp3", start: 0 },
      { answer: "Cassini: Saturn radio emissions", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/584791main_spookysaturn.mp3", start: 0 },
      { answer: "Stardust passes Comet Tempel 1", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/598980main_stardust_tempel1.mp3", start: 0 },
      { answer: "LCROSS Water on the Moon song", sound: "https://www.nasa.gov/wp-content/uploads/2015/01/583775main_lcross_marmie_water_moon.mp3", start: 0 },
    ],
    alpha: [
      { answer: "First sounds from Mars (Perseverance, original with rover self-noise)", sound: "https://assets.science.nasa.gov/content/dam/science/psd/mars/downloadable_items/4/5/45705_1st_Sounds_from_Mars_includes_rover_self-noise.wav", start: 0 },
      { answer: "First sounds from Mars (Perseverance, filtered)", sound: "https://assets.science.nasa.gov/content/dam/science/psd/mars/downloadable_items/4/5/45704_1st_Sounds_from_Mars_filters_out_rover_self-noise.wav", start: 0 },
      { answer: "First acoustic recording of SuperCam laser shots on Mars", sound: "https://assets.science.nasa.gov/content/dam/science/psd/mars/downloadable_items/4/5/45831_SCAM_MIC_SOL012_RUN001.mp3", start: 0 },
      { answer: "Perseverance rover driving on Mars, Sol 16 (90-second highlights)", sound: "https://assets.science.nasa.gov/content/dam/science/psd/mars/downloadable_items/4/5/45857_FILTERED_HIGHLIGHTS_-_Sol16RoverDriveHighlights.mp3", start: 0 },
      { answer: "Ingenuity helicopter flying on Mars, heard by Perseverance (flight 4)", sound: "https://assets.science.nasa.gov/content/dam/science/psd/mars/downloadable_items/4/4/46087_20210507_HelicopterFliesOnMars.mp3", start: 0 },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
