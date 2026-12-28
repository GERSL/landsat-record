# Four moving parts of the GERS Laboratory website

The website runs on WordPress (UConn Aurora), which takes program code out of its pages. These four parts need a little code, so they live here, and the pages show them in a frame.

| File | Page | What it is |
| --- | --- | --- |
| `maps.html` | [Maps](https://gerslab.cahnr.uconn.edu/science-products/) | Eight maps to look at and open |
| `grants.html` | [Grants](https://gerslab.cahnr.uconn.edu/research/) | One square is $10,000: all active and past grants |
| `today.html` | [Grants](https://gerslab.cahnr.uconn.edu/research/) | The red line for today, over the time bars |
| `tools.html` | [Tools](https://gerslab.cahnr.uconn.edu/tools/) | Our GitHub at night: one star in the sky for each star on GitHub |
| `team.html` | [Team](https://gerslab.cahnr.uconn.edu/our-team/) | A flight from space to the Young Building |

## How to update

Open the file here on GitHub, press the pencil, change it, and press "Commit changes". The website shows the change after about ten minutes.

* **A new grant:** add a line to the first list in `grants.html` (or move a line to the second list when the grant has ended). The squares follow by themselves. Then add the grant to the table of the Grants page in WordPress too.
* **New stars and commits:** change the numbers in the list at the start of `tools/sky.js`, and the date in WordPress (Pages, Tools).
* **A new map:** add its words, colors and small picture to `maps.html`, and its large picture to the list at the end of that file.
* **The red line for today** moves by itself.

The title and the first words of each page are in WordPress, not here.

## Pictures and data

Maps: from the lab's own map products. The satellite background in the near-real-time picture is from Google.
Team: NASA VIIRS, NASA HLS (Landsat and Sentinel-2), USDA NAIP, and aerial photos and lidar heights from CT ECO.
