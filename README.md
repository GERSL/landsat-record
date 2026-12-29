# The Landsat record

One 30-meter Landsat pixel in the Wax Lake Delta, Louisiana, as a music record you can play.

- One turn of the record is one year, from 1972 at the center to 2026 at the edge.
- Each of the 1,919 colored pieces is one satellite image.
- Seven spectral bands play seven instruments. A higher value plays a higher note.
- Visitors can change the instruments, the scale, the speed and the echo.

**Play it:** https://gersl.github.io/landsat-record/

Made for the [Global Environmental Remote Sensing (GERS) Laboratory](https://gerslab.cahnr.uconn.edu/), University of Connecticut.

## Files

| File | What it is |
| --- | --- |
| `index.html` | the page |
| `record.js` | the record, the notes and the sound (no libraries needed) |
| `pixel.json` | the data: date, satellite, clear or cloudy, seven bands and the color of each image |
| `sounds.json`, `snd/` | the ten instruments |
| `img/`, `fonts/` | logo, icons and letters |
| `maps.html`, `grants.html`, `today.html`, `tools.html`, `team.html` and their folders | parts for the lab website, see below |

To try it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Four interactive parts for the lab website

This repository also keeps the interactive versions of four pages of [gerslab.cahnr.uconn.edu](https://gerslab.cahnr.uconn.edu/).

| Open it | Page on the website | What it is |
| --- | --- | --- |
| [maps.html](https://gersl.github.io/landsat-record/maps.html) | [Maps](https://gerslab.cahnr.uconn.edu/science-products/) | Eight maps to look at and open |
| [grants.html](https://gersl.github.io/landsat-record/grants.html) | [Grants](https://gerslab.cahnr.uconn.edu/research/) | One square is $10,000: all active and past grants |
| [tools.html](https://gersl.github.io/landsat-record/tools.html) | [Tools](https://gerslab.cahnr.uconn.edu/tools/) | Our GitHub at night: one star in the sky for each star on GitHub |
| [team.html](https://gersl.github.io/landsat-record/team.html) | [Team](https://gerslab.cahnr.uconn.edu/our-team/) | A flight from space to the Young Building |

`today.html` is a small red line that marks today over a time bar.

The website shows pictures and films made from these parts, because its system (UConn Aurora) does not show frames from this address. After a change here, the pictures on the website have to be made again.

To change a part, open its file here on GitHub, press the pencil, edit, and press "Commit changes". The page changes after about ten minutes.

- **A new grant:** add a line to the first list in `grants.html`, or move a line to the second list when the grant has ended. The squares follow by themselves.
- **New stars and commits:** change the numbers in the list at the start of `tools/sky.js`.
- **A new map:** add its words, colors and small picture to `maps.html`, and its large picture to the list at the end of that file.

Pictures and data for these parts: the maps are the lab's own map products, and the satellite background in the near-real-time picture is from Google. Team uses NASA VIIRS, NASA HLS (Landsat and Sentinel-2), USDA NAIP, and aerial photos and lidar heights from CT ECO.

## Data and credits

- Data: Landsat Collection 2, U.S. Geological Survey, read through the Microsoft Planetary Computer. 1982 to 2026 is surface reflectance and surface temperature. The older scanner images are top-of-atmosphere reflectance.
- Piano, harp, guitar, flute and cello sounds: [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), CC BY 3.0. The other instruments are computed.
- Letters: Sorts Mill Goudy and IBM Plex Sans, SIL Open Font License.
