import { useEffect, useState } from "react";
import { Box, Button, HStack, Link, Text } from "@chakra-ui/react";
import {
  readAnalyticsPreference,
  setAnalyticsPreference,
  updateGoogleAnalytics,
} from "../utils/googleAnalytics.js";

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
const settingsHash = "#analytics-settings";
const productionHosts = ["techfren.net", "www.techfren.net"];

function AnalyticsPreferences() {
  const [preference, setPreference] = useState(readAnalyticsPreference);
  const [showSettings, setShowSettings] = useState(
    () => window.location.hash === settingsHash,
  );

  useEffect(() => {
    function syncPreference() {
      setPreference(readAnalyticsPreference());
    }

    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  useEffect(() => {
    updateGoogleAnalytics(measurementId, preference === "allowed" && !showSettings);
  }, [preference, showSettings]);

  function choose(nextPreference) {
    setAnalyticsPreference(nextPreference);
    setPreference(nextPreference);
    if (showSettings) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
      setShowSettings(false);
    }
  }

  if (preference && !showSettings) return null;

  return (
    <Box
      as="aside"
      aria-label="Analytics preferences"
      position="fixed"
      insetInline={4}
      bottom={4}
      ml="auto"
      maxW="380px"
      zIndex="banner"
      bg="gray.900"
      color="white"
      border="1px solid"
      borderColor="gray.600"
      borderRadius="md"
      boxShadow="lg"
      p={4}
    >
      <Text fontWeight="semibold">Website analytics</Text>
      <Text fontSize="sm" mt={1} mb={3}>
        Allow Google Analytics to help us see which pages people use.{" "}
        <Link href="/privacy" textDecoration="underline">Privacy policy</Link>
      </Text>
      <HStack spacing={2}>
        <Button size="sm" variant="outline" colorScheme="whiteAlpha" onClick={() => choose("allowed")}>
          Allow analytics
        </Button>
        <Button size="sm" variant="outline" colorScheme="whiteAlpha" onClick={() => choose("denied")}>
          Decline
        </Button>
      </HStack>
    </Box>
  );
}

export default function GoogleAnalytics() {
  const isProductionHost = productionHosts.includes(window.location.hostname);
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId) || !isProductionHost) return null;
  return <AnalyticsPreferences />;
}
