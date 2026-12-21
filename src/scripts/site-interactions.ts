import { useCountdown } from "./hooks/useCountdown";
import { useFooterAddressBar } from "./hooks/useFooterAddressBar";
import { useFooterNavigationVisibility } from "./hooks/useFooterNavigationVisibility";
import { useIntroSequence } from "./hooks/useIntroSequence";
import { useNavigationHighlight } from "./hooks/useNavigationHighlight";
import { useScrollReveals } from "./hooks/useScrollReveals";

useCountdown();
useIntroSequence();
useNavigationHighlight();
useScrollReveals();
useFooterNavigationVisibility();
useFooterAddressBar();
