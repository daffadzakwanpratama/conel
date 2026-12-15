/* ==========================================================================
   CONEL — Home Page Entry Point (index.html)
   ========================================================================== */

import { initNavbar } from '../modules/navbar.js';
import { initPixelMatrix } from '../modules/pixel-matrix.js';
import { initEmberCursor } from '../modules/cursor.js';
import { initHeroCursorGrid } from '../modules/hero-grid.js';
import { initFeatureSplitSection } from '../modules/feature-split.js';
import { initWhatWeBuildSection } from '../modules/what-we-build.js';
import { initClientWorksStage } from '../modules/client-works.js';

initNavbar({ withLogoDock: true, withAutoHide: true });
const pixelEngine = initPixelMatrix();
initEmberCursor();
initHeroCursorGrid();
initFeatureSplitSection();
initWhatWeBuildSection();
initClientWorksStage();
pixelEngine.prewarmAll();