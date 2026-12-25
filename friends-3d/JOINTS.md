# The joints of our four people

Made by `node friends-3d/make-joints.js` from `src/skeleton` and the cast. Do not edit: change the skeleton and run it again.
The same numbers for a program, all bones, both sides: [joints.json](joints.json).

## Directions
- Blender's axes: **the person looks to -Y, up is +Z**. +X is the person's **own left**.
- `.L` and `.R` are the person's own left and right. In the front view `.L` is on the right of the picture.
- **Metres:** 0 is the floor between the feet, and the size of the person is already in it.
- **Sheet pixels:** the space of the head files (100 pixels = 1 Blender metre). 0 is the axis of the head at the height of the eyes, so a body built with these numbers fits under the head as it is.

## The rest pose
The skeleton: upper arm **25.9** out from hanging, elbow bent **14.1** (to the front), knee bent **7.6**. So 26, 14 and 8 is right.
Our people are drawn with narrower shoulders and a little shorter arms than the bare skeleton. The tables here have the arms as drawn. That changes the angles a little:

|  | upper arm out | elbow | knee |
| --- | --- | --- | --- |
| bun | 26.8 | 13.6 | 7.6 |
| quiff | 26.3 | 13.9 | 7.6 |
| long | 26.8 | 13.6 | 7.6 |
| broad | 26.6 | 13.8 | 7.6 |

- The feet are flat on the floor and look straight to the front, the ankles 23 cm apart (Bun). The head looks straight to the front, not tilted.
- The hand goes on in the line of the forearm. The palm looks at the leg, the thumb is in front. The fingers are nearly straight and a little apart.

## The heads: how big, and where
|  | chin to top of the hair, ours | the same, theirs | 1 Blender metre of the head = ours | eyes at (metres) | floor below the eyes (sheet pixels) |
| --- | --- | --- | --- | --- | --- |
| bun | 0.243 m | 185 pixels | 0.1317 m | 0.000, -0.019, 1.538 | 1168 |
| quiff | 0.248 m | 204 pixels | 0.1218 m | 0.000, -0.020, 1.607 | 1319 |
| long | 0.241 m | 190 pixels | 0.1269 m | 0.000, -0.019, 1.538 | 1212 |
| broad | 0.257 m | 202 pixels | 0.1268 m | 0.000, -0.020, 1.615 | 1274 |

How it was worked out: chin to top of the hair in the front view (without the knot of the bun), in our drawn head (`face.js`, with the head size of the person) and in the 3D head (not in this repo). Ours divided by theirs is the scale.
For Bun the width of the hair and the way from eyes to chin give the same scale within 1 %. The eyes of both lie on one line. To make a body in the size of the heads: use the sheet pixels below. To bring a head to our size: scale it with the third number.

## Joints, in metres
Start = the joint itself, where the bone turns. End = the next joint. The right side is the same with a minus before x.

### bun

| bone | hangs on | start x, y, z | end x, y, z | long | start, sheet pixels | end, sheet pixels |
| --- | --- | --- | --- | --- | --- | --- |
| Hips | Root | 0.000, 0.000, 0.820 | 0.000, 0.000, 0.963 | 0.143 | 0, 14, -545 | 0, 14, -437 |
| Spine | Hips | 0.000, 0.000, 0.963 | 0.000, 0.000, 1.133 | 0.170 | 0, 14, -437 | 0, 14, -308 |
| Chest | Spine | 0.000, 0.000, 1.133 | 0.000, 0.000, 1.326 | 0.193 | 0, 14, -308 | 0, 14, -161 |
| Neck | Chest | 0.000, 0.000, 1.326 | 0.000, -0.013, 1.439 | 0.114 | 0, 14, -161 | 0, 5, -75 |
| Head | Neck | 0.000, -0.013, 1.439 | 0.000, -0.013, 1.678 | 0.239 | 0, 5, -75 | 0, 5, 106 |
| Clavicle.L | Chest | 0.041, 0.001, 1.302 | 0.132, 0.001, 1.304 | 0.090 | 31, 15, -179 | 100, 15, -178 |
| UpperArm.L | Clavicle.L | 0.132, 0.001, 1.304 | 0.250, -0.011, 1.067 | 0.265 | 100, 15, -178 | 190, 6, -358 |
| Forearm.L | UpperArm.L | 0.250, -0.011, 1.067 | 0.343, -0.075, 0.866 | 0.231 | 190, 6, -358 | 261, -43, -511 |
| Hand.L | Forearm.L | 0.343, -0.075, 0.866 | 0.362, -0.102, 0.807 | 0.067 | 261, -43, -511 | 275, -63, -555 |
| Index1.L | Hand.L | 0.352, -0.114, 0.812 | 0.361, -0.130, 0.779 | 0.037 | 267, -72, -552 | 274, -84, -577 |
| Index2.L | Index1.L | 0.361, -0.130, 0.779 | 0.365, -0.138, 0.759 | 0.022 | 274, -84, -577 | 277, -90, -592 |
| Index3.L | Index2.L | 0.365, -0.138, 0.759 | 0.366, -0.143, 0.747 | 0.013 | 277, -90, -592 | 278, -94, -601 |
| Middle1.L | Hand.L | 0.362, -0.102, 0.807 | 0.374, -0.114, 0.769 | 0.041 | 275, -63, -555 | 284, -72, -584 |
| Middle2.L | Middle1.L | 0.374, -0.114, 0.769 | 0.380, -0.120, 0.746 | 0.025 | 284, -72, -584 | 289, -77, -602 |
| Middle3.L | Middle2.L | 0.380, -0.120, 0.746 | 0.383, -0.123, 0.733 | 0.013 | 289, -77, -602 | 291, -79, -611 |
| Ring1.L | Hand.L | 0.366, -0.086, 0.807 | 0.379, -0.095, 0.772 | 0.038 | 278, -51, -555 | 288, -57, -582 |
| Ring2.L | Ring1.L | 0.379, -0.095, 0.772 | 0.385, -0.099, 0.749 | 0.024 | 288, -57, -582 | 293, -61, -599 |
| Ring3.L | Ring2.L | 0.385, -0.099, 0.749 | 0.388, -0.102, 0.736 | 0.013 | 293, -61, -599 | 295, -63, -609 |
| Little1.L | Hand.L | 0.367, -0.070, 0.809 | 0.380, -0.069, 0.783 | 0.029 | 279, -39, -553 | 289, -38, -573 |
| Little2.L | Little1.L | 0.380, -0.069, 0.783 | 0.386, -0.068, 0.767 | 0.017 | 289, -38, -573 | 293, -37, -585 |
| Little3.L | Little2.L | 0.386, -0.068, 0.767 | 0.390, -0.068, 0.755 | 0.012 | 293, -37, -585 | 296, -37, -594 |
| Thumb1.L | Hand.L | 0.336, -0.090, 0.855 | 0.326, -0.115, 0.834 | 0.034 | 255, -54, -519 | 247, -73, -535 |
| Thumb2.L | Thumb1.L | 0.326, -0.115, 0.834 | 0.316, -0.136, 0.813 | 0.031 | 247, -73, -535 | 240, -89, -550 |
| Thumb3.L | Thumb2.L | 0.316, -0.136, 0.813 | 0.310, -0.151, 0.801 | 0.020 | 240, -89, -550 | 236, -100, -560 |
| Thigh.L | Hips | 0.085, 0.000, 0.817 | 0.101, -0.024, 0.464 | 0.354 | 65, 14, -548 | 77, -4, -816 |
| Shin.L | Thigh.L | 0.101, -0.024, 0.464 | 0.116, 0.000, 0.099 | 0.366 | 77, -4, -816 | 88, 14, -1093 |
| Foot.L | Shin.L | 0.116, 0.000, 0.099 | 0.130, -0.126, 0.040 | 0.140 | 88, 14, -1093 | 99, -81, -1138 |
| Toe.L | Foot.L | 0.130, -0.126, 0.040 | 0.140, -0.205, 0.020 | 0.082 | 99, -81, -1138 | 106, -141, -1153 |

### quiff (size 1.045, in the numbers)

| bone | hangs on | start x, y, z | end x, y, z | long | start, sheet pixels | end, sheet pixels |
| --- | --- | --- | --- | --- | --- | --- |
| Hips | Root | 0.000, 0.000, 0.857 | 0.000, 0.000, 1.006 | 0.149 | 0, 16, -616 | 0, 16, -493 |
| Spine | Hips | 0.000, 0.000, 1.006 | 0.000, 0.000, 1.184 | 0.178 | 0, 16, -493 | 0, 16, -347 |
| Chest | Spine | 0.000, 0.000, 1.184 | 0.000, 0.000, 1.386 | 0.202 | 0, 16, -347 | 0, 16, -182 |
| Neck | Chest | 0.000, 0.000, 1.386 | 0.000, -0.014, 1.504 | 0.119 | 0, 16, -182 | 0, 5, -85 |
| Head | Neck | 0.000, -0.014, 1.504 | 0.000, -0.014, 1.755 | 0.251 | 0, 5, -85 | 0, 5, 121 |
| Clavicle.L | Chest | 0.043, 0.001, 1.361 | 0.165, 0.001, 1.363 | 0.122 | 35, 17, -202 | 135, 17, -201 |
| UpperArm.L | Clavicle.L | 0.165, 0.001, 1.363 | 0.286, -0.012, 1.115 | 0.276 | 135, 17, -201 | 235, 7, -404 |
| Forearm.L | UpperArm.L | 0.286, -0.012, 1.115 | 0.378, -0.079, 0.904 | 0.239 | 235, 7, -404 | 310, -48, -577 |
| Hand.L | Forearm.L | 0.378, -0.079, 0.904 | 0.398, -0.109, 0.837 | 0.077 | 310, -48, -577 | 327, -73, -632 |
| Index1.L | Hand.L | 0.386, -0.123, 0.843 | 0.396, -0.140, 0.807 | 0.040 | 317, -85, -628 | 325, -98, -656 |
| Index2.L | Index1.L | 0.396, -0.140, 0.807 | 0.400, -0.149, 0.786 | 0.024 | 325, -98, -656 | 328, -106, -674 |
| Index3.L | Index2.L | 0.400, -0.149, 0.786 | 0.401, -0.154, 0.773 | 0.014 | 328, -106, -674 | 329, -110, -684 |
| Middle1.L | Hand.L | 0.398, -0.109, 0.837 | 0.411, -0.122, 0.797 | 0.044 | 327, -73, -632 | 337, -84, -665 |
| Middle2.L | Middle1.L | 0.411, -0.122, 0.797 | 0.417, -0.129, 0.772 | 0.027 | 337, -84, -665 | 342, -89, -686 |
| Middle3.L | Middle2.L | 0.417, -0.129, 0.772 | 0.420, -0.132, 0.758 | 0.014 | 342, -89, -686 | 344, -92, -697 |
| Ring1.L | Hand.L | 0.403, -0.091, 0.837 | 0.416, -0.100, 0.799 | 0.041 | 331, -59, -632 | 342, -66, -663 |
| Ring2.L | Ring1.L | 0.416, -0.100, 0.799 | 0.423, -0.105, 0.775 | 0.025 | 342, -66, -663 | 347, -70, -683 |
| Ring3.L | Ring2.L | 0.423, -0.105, 0.775 | 0.425, -0.108, 0.762 | 0.014 | 347, -70, -683 | 349, -72, -694 |
| Little1.L | Hand.L | 0.405, -0.072, 0.840 | 0.418, -0.072, 0.812 | 0.031 | 332, -43, -630 | 343, -43, -653 |
| Little2.L | Little1.L | 0.418, -0.072, 0.812 | 0.424, -0.071, 0.794 | 0.018 | 343, -43, -653 | 348, -42, -667 |
| Little3.L | Little2.L | 0.424, -0.071, 0.794 | 0.428, -0.070, 0.782 | 0.013 | 348, -42, -667 | 351, -41, -677 |
| Thumb1.L | Hand.L | 0.369, -0.095, 0.892 | 0.358, -0.123, 0.870 | 0.037 | 303, -62, -587 | 294, -85, -605 |
| Thumb2.L | Thumb1.L | 0.358, -0.123, 0.870 | 0.347, -0.146, 0.847 | 0.034 | 294, -85, -605 | 285, -103, -624 |
| Thumb3.L | Thumb2.L | 0.347, -0.146, 0.847 | 0.340, -0.162, 0.834 | 0.022 | 285, -103, -624 | 279, -117, -635 |
| Thigh.L | Hips | 0.089, 0.000, 0.854 | 0.105, -0.025, 0.485 | 0.370 | 73, 16, -618 | 87, -4, -921 |
| Shin.L | Thigh.L | 0.105, -0.025, 0.485 | 0.121, 0.000, 0.103 | 0.383 | 87, -4, -921 | 100, 16, -1234 |
| Foot.L | Shin.L | 0.121, 0.000, 0.103 | 0.136, -0.132, 0.042 | 0.146 | 100, 16, -1234 | 112, -92, -1285 |
| Toe.L | Foot.L | 0.136, -0.132, 0.042 | 0.146, -0.214, 0.021 | 0.086 | 112, -92, -1285 | 120, -159, -1302 |

### long

| bone | hangs on | start x, y, z | end x, y, z | long | start, sheet pixels | end, sheet pixels |
| --- | --- | --- | --- | --- | --- | --- |
| Hips | Root | 0.000, 0.000, 0.820 | 0.000, 0.000, 0.963 | 0.143 | 0, 15, -566 | 0, 15, -453 |
| Spine | Hips | 0.000, 0.000, 0.963 | 0.000, 0.000, 1.133 | 0.170 | 0, 15, -453 | 0, 15, -319 |
| Chest | Spine | 0.000, 0.000, 1.133 | 0.000, 0.000, 1.326 | 0.193 | 0, 15, -319 | 0, 15, -167 |
| Neck | Chest | 0.000, 0.000, 1.326 | 0.000, -0.013, 1.439 | 0.114 | 0, 15, -167 | 0, 5, -78 |
| Head | Neck | 0.000, -0.013, 1.439 | 0.000, -0.013, 1.676 | 0.237 | 0, 5, -78 | 0, 5, 109 |
| Clavicle.L | Chest | 0.041, 0.001, 1.302 | 0.132, 0.001, 1.304 | 0.090 | 32, 16, -186 | 104, 16, -184 |
| UpperArm.L | Clavicle.L | 0.132, 0.001, 1.304 | 0.250, -0.011, 1.067 | 0.265 | 104, 16, -184 | 197, 6, -371 |
| Forearm.L | UpperArm.L | 0.250, -0.011, 1.067 | 0.343, -0.075, 0.866 | 0.231 | 197, 6, -371 | 271, -44, -530 |
| Hand.L | Forearm.L | 0.343, -0.075, 0.866 | 0.362, -0.102, 0.807 | 0.067 | 271, -44, -530 | 285, -65, -576 |
| Index1.L | Hand.L | 0.352, -0.114, 0.812 | 0.361, -0.130, 0.779 | 0.037 | 277, -75, -572 | 284, -87, -598 |
| Index2.L | Index1.L | 0.361, -0.130, 0.779 | 0.365, -0.138, 0.759 | 0.022 | 284, -87, -598 | 287, -94, -614 |
| Index3.L | Index2.L | 0.365, -0.138, 0.759 | 0.366, -0.143, 0.747 | 0.013 | 287, -94, -614 | 289, -97, -624 |
| Middle1.L | Hand.L | 0.362, -0.102, 0.807 | 0.374, -0.114, 0.769 | 0.041 | 285, -65, -576 | 295, -75, -606 |
| Middle2.L | Middle1.L | 0.374, -0.114, 0.769 | 0.380, -0.120, 0.746 | 0.025 | 295, -75, -606 | 300, -80, -624 |
| Middle3.L | Middle2.L | 0.380, -0.120, 0.746 | 0.383, -0.123, 0.733 | 0.013 | 300, -80, -624 | 302, -82, -634 |
| Ring1.L | Hand.L | 0.366, -0.086, 0.807 | 0.379, -0.095, 0.772 | 0.038 | 289, -53, -576 | 299, -60, -604 |
| Ring2.L | Ring1.L | 0.379, -0.095, 0.772 | 0.385, -0.099, 0.749 | 0.024 | 299, -60, -604 | 304, -63, -622 |
| Ring3.L | Ring2.L | 0.385, -0.099, 0.749 | 0.388, -0.102, 0.736 | 0.013 | 304, -63, -622 | 306, -65, -632 |
| Little1.L | Hand.L | 0.367, -0.070, 0.809 | 0.380, -0.069, 0.783 | 0.029 | 289, -40, -574 | 300, -39, -595 |
| Little2.L | Little1.L | 0.380, -0.069, 0.783 | 0.386, -0.068, 0.767 | 0.017 | 300, -39, -595 | 304, -39, -607 |
| Little3.L | Little2.L | 0.386, -0.068, 0.767 | 0.390, -0.068, 0.755 | 0.012 | 304, -39, -607 | 307, -38, -617 |
| Thumb1.L | Hand.L | 0.336, -0.090, 0.855 | 0.326, -0.115, 0.834 | 0.034 | 265, -56, -539 | 257, -76, -555 |
| Thumb2.L | Thumb1.L | 0.326, -0.115, 0.834 | 0.316, -0.136, 0.813 | 0.031 | 257, -76, -555 | 249, -92, -571 |
| Thumb3.L | Thumb2.L | 0.316, -0.136, 0.813 | 0.310, -0.151, 0.801 | 0.020 | 249, -92, -571 | 244, -104, -581 |
| Thigh.L | Hips | 0.085, 0.000, 0.817 | 0.101, -0.024, 0.464 | 0.354 | 67, 15, -568 | 80, -4, -846 |
| Shin.L | Thigh.L | 0.101, -0.024, 0.464 | 0.116, 0.000, 0.099 | 0.366 | 80, -4, -846 | 91, 15, -1134 |
| Foot.L | Shin.L | 0.116, 0.000, 0.099 | 0.130, -0.126, 0.040 | 0.140 | 91, 15, -1134 | 102, -84, -1180 |
| Toe.L | Foot.L | 0.130, -0.126, 0.040 | 0.140, -0.205, 0.020 | 0.082 | 102, -84, -1180 | 110, -147, -1196 |

### broad (size 1.05, in the numbers)

| bone | hangs on | start x, y, z | end x, y, z | long | start, sheet pixels | end, sheet pixels |
| --- | --- | --- | --- | --- | --- | --- |
| Hips | Root | 0.000, 0.000, 0.861 | 0.000, 0.000, 1.011 | 0.150 | 0, 16, -595 | 0, 16, -476 |
| Spine | Hips | 0.000, 0.000, 1.011 | 0.000, 0.000, 1.190 | 0.178 | 0, 16, -476 | 0, 16, -335 |
| Chest | Spine | 0.000, 0.000, 1.190 | 0.000, 0.000, 1.392 | 0.203 | 0, 16, -335 | 0, 16, -176 |
| Neck | Chest | 0.000, 0.000, 1.392 | 0.000, -0.014, 1.511 | 0.119 | 0, 16, -176 | 0, 5, -82 |
| Head | Neck | 0.000, -0.014, 1.511 | 0.000, -0.014, 1.768 | 0.257 | 0, 5, -82 | 0, 5, 120 |
| Clavicle.L | Chest | 0.043, 0.001, 1.367 | 0.173, 0.001, 1.369 | 0.130 | 34, 17, -195 | 137, 17, -194 |
| UpperArm.L | Clavicle.L | 0.173, 0.001, 1.369 | 0.297, -0.012, 1.121 | 0.278 | 137, 17, -194 | 234, 7, -390 |
| Forearm.L | UpperArm.L | 0.297, -0.012, 1.121 | 0.392, -0.079, 0.909 | 0.241 | 234, 7, -390 | 309, -46, -557 |
| Hand.L | Forearm.L | 0.392, -0.079, 0.909 | 0.412, -0.110, 0.841 | 0.077 | 309, -46, -557 | 325, -71, -610 |
| Index1.L | Hand.L | 0.401, -0.124, 0.847 | 0.410, -0.140, 0.811 | 0.040 | 316, -82, -606 | 323, -95, -634 |
| Index2.L | Index1.L | 0.410, -0.140, 0.811 | 0.414, -0.149, 0.790 | 0.024 | 323, -95, -634 | 327, -102, -651 |
| Index3.L | Index2.L | 0.414, -0.149, 0.790 | 0.416, -0.154, 0.777 | 0.014 | 327, -102, -651 | 328, -106, -661 |
| Middle1.L | Hand.L | 0.412, -0.110, 0.841 | 0.425, -0.122, 0.801 | 0.044 | 325, -71, -610 | 336, -81, -642 |
| Middle2.L | Middle1.L | 0.425, -0.122, 0.801 | 0.432, -0.129, 0.775 | 0.027 | 336, -81, -642 | 341, -86, -662 |
| Middle3.L | Middle2.L | 0.432, -0.129, 0.775 | 0.434, -0.133, 0.762 | 0.014 | 341, -86, -662 | 343, -89, -673 |
| Ring1.L | Hand.L | 0.418, -0.092, 0.841 | 0.431, -0.101, 0.803 | 0.041 | 330, -57, -611 | 340, -64, -640 |
| Ring2.L | Ring1.L | 0.431, -0.101, 0.803 | 0.437, -0.106, 0.779 | 0.025 | 340, -64, -640 | 345, -68, -659 |
| Ring3.L | Ring2.L | 0.437, -0.106, 0.779 | 0.440, -0.108, 0.765 | 0.014 | 345, -68, -659 | 347, -70, -670 |
| Little1.L | Hand.L | 0.419, -0.073, 0.844 | 0.432, -0.072, 0.816 | 0.031 | 330, -42, -608 | 341, -41, -630 |
| Little2.L | Little1.L | 0.432, -0.072, 0.816 | 0.439, -0.071, 0.799 | 0.018 | 341, -41, -630 | 346, -40, -644 |
| Little3.L | Little2.L | 0.439, -0.071, 0.799 | 0.442, -0.071, 0.786 | 0.013 | 346, -40, -644 | 349, -40, -654 |
| Thumb1.L | Hand.L | 0.383, -0.096, 0.896 | 0.372, -0.124, 0.874 | 0.038 | 302, -60, -567 | 293, -82, -584 |
| Thumb2.L | Thumb1.L | 0.372, -0.124, 0.874 | 0.361, -0.146, 0.851 | 0.034 | 293, -82, -584 | 285, -100, -603 |
| Thumb3.L | Thumb2.L | 0.361, -0.146, 0.851 | 0.354, -0.163, 0.838 | 0.022 | 285, -100, -603 | 279, -113, -613 |
| Thigh.L | Hips | 0.089, 0.000, 0.858 | 0.106, -0.025, 0.487 | 0.372 | 70, 16, -597 | 84, -4, -890 |
| Shin.L | Thigh.L | 0.106, -0.025, 0.487 | 0.122, 0.000, 0.104 | 0.384 | 84, -4, -890 | 96, 16, -1192 |
| Foot.L | Shin.L | 0.122, 0.000, 0.104 | 0.137, -0.132, 0.042 | 0.147 | 96, 16, -1192 | 108, -89, -1241 |
| Toe.L | Foot.L | 0.137, -0.132, 0.042 | 0.147, -0.215, 0.021 | 0.086 | 108, -89, -1241 | 116, -154, -1257 |

- The end of a last finger bone is the middle of the finger tip: the skin goes 4 to 6 mm further. The end of Toe is the tip of the shoe, the end of Head the top of the hair.
- `Thumb3` is new: our skeleton has two thumb joints, but a thumb needs a third one to lie across a fist.
- `Root` and `FACE` (in the json) are controls, not body parts.
- **Ours only, nothing to model for:** the hidden helpers `Low`, `Waist`, `Ribs`, `Arm0.L`, `Arm1.L`, `Arm2.L`, `Fore0.L`, `Fore1.L`, `Fore2.L`, `Arm0.R`, `Arm1.R`, `Arm2.R`, `Fore0.R`, `Fore1.R`, `Fore2.R`. They spread a bend or a twist over the cloth.

## Which way each joint bends
Three numbers in degrees, `go: [forward, out, twist]`, 0 = the rest pose, done in this order, round the axes of the parent bone at rest (so they go along with it). The axis is the one of the rest pose; the right hand rule gives the plus (thumb along the axis, the fingers show the turn). Range = where a normal adult stops, from `joints.js`, measured from a straight joint and a hanging arm, not from the rest pose.

| bone | number | a plus does | axis for the plus, left side | right side | range |
| --- | --- | --- | --- | --- | --- |
| Spine | forward | the back bends to the front | +X | +X | -25 to 55 |
| Spine | out | leans to the person's own left | +Y | +Y | -25 to 25 |
| Spine | twist | turns to the person's own left | +Z | +Z | -8 to 8 |
| Chest | forward | the ribs bend to the front | +X | +X | -13 to 28 |
| Chest | out | lean to their own left | +Y | +Y | -20 to 20 |
| Chest | twist | turn to their own left | +Z | +Z | -35 to 35 |
| Neck | forward | the low part of the neck bends to the front | +X | +X | -42 to 43 |
| Neck | out | leans to their own left | +Y | +Y | -35 to 35 |
| Neck | twist | turns to their own left | +Z | +Z | -34 to 34 |
| Head | forward | nods down, on the neck | +X | +X | -27 to 20 |
| Head | out | leans to their own left | +Y | +Y | -14 to 14 |
| Head | twist | turns to their own left | +Z | +Z | -45 to 45 |
| Clavicle | out | the shoulder end goes up | -Y | +Y | -10 to 35 |
| Clavicle | twist | the shoulder end goes back | +Z | -Z | -15 to 20 |
| UpperArm | forward | the arm goes to the front and up | -X | -X | -50 to 180 |
| UpperArm | out | the arm goes out to the side and up, a minus brings it to the body | -Y | +Y | -45 to 180 |
| UpperArm | twist | the arm turns round its own length, its front outward | +Z | -Z | -75 to 70 |
| Forearm | forward | the elbow bends, the hand comes up in front. Never a minus: an elbow does not bend back | -X | -X | 0 to 147 |
| Forearm | twist | arm hanging: the palm turns to the front, thumb outward. Elbow bent: the forearm swings outward | +Z | -Z | -80 to 88 |
| Hand | forward | the hand goes to the front, seen from the hanging arm | -X | -X |  |
| Hand | out | the hand goes outward | -Y | +Y |  |
| Index1 | out | the finger opens outward, a MINUS closes it into the palm (the palm looks at the leg). The same for every finger joint | -Y | +Y |  |
| Thigh | forward | the leg goes to the front and up | -X | -X | -17 to 125 |
| Thigh | out | the leg goes out to the side | -Y | +Y | -28 to 40 |
| Thigh | twist | the leg turns round its own length, its front outward | +Z | -Z | -35 to 40 |
| Shin | forward | NEVER a plus: a MINUS bends the knee, the foot goes back | -X | -X | -140 to 2 |
| Foot | forward | the toes come up, a minus points the foot down | -X | -X | -55 to 20 |
| Toe | forward | the toes bend up | -X | -X | -40 to 65 |

## What we ask for
1. **The mesh in our rest pose**, with its joints on the table above. The arms stand far enough from the body for a clean armpit, so nothing has to be posed again before it is bound. A second, relaxed pose is not needed.
2. **One `.blend` for each person**, with the script that makes it beside it. A `.blend` keeps the materials, the colours on the points, the flow of the hair and shape keys; a `.glb` loses most of a material.
3. At every joint three or more rings of points: shoulder, elbow, wrist, each finger joint, hip, knee, ankle, neck. Fingers apart from each other, not grown together.
4. Head, hair, eyes, body, clothes, hands and shoes as separate objects, named, scale applied. No bones and no weights: those are ours.
5. The skin under the clothes only where it can be seen (neck, wrists), a few centimetres further in.
