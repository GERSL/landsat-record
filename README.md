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

To try it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Data and credits

- Data: Landsat Collection 2, U.S. Geological Survey, read through the Microsoft Planetary Computer. 1982 to 2026 is surface reflectance and surface temperature. The older scanner images are top-of-atmosphere reflectance.
- Piano, harp, guitar, flute and cello sounds: [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), CC BY 3.0. The other instruments are computed.
- Letters: Sorts Mill Goudy and IBM Plex Sans, SIL Open Font License.
