"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin } from "lucide-react";
import { GoogleMap, useJsApiLoader, MarkerF } from "@react-google-maps/api";
import { Skeleton } from "./ui/skeleton";

interface Supermarket {
  id: string;
  name: string;
  position: {
    lat: number;
    lng: number;
  };
}

// Mock supermarkets with positions relative to a central point
const getMockSupermarkets = (
  lat: number,
  lng: number
): Supermarket[] => [
  { id: "sm1", name: "Fresh Foods Market", position: { lat: lat + 0.005, lng: lng - 0.005 } },
  { id: "sm2", name: "The Corner Store", position: { lat: lat - 0.005, lng: lng + 0.005 } },
  { id: "sm3", name: "Grocer's Heaven", position: { lat: lat + 0.008, lng: lng + 0.008 } },
  { id: "sm4", name: "SuperMart", position: { lat: lat - 0.002, lng: - lng - 0.003 } },
];

const libraries: ("places" | "maps")[] = ["places", "maps"];

export function NearbySupermarket() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });

  const handleFetchLocation = () => {
    setIsLoading(true);
    setError(null);
    setSupermarkets([]);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        setSupermarkets(getMockSupermarkets(latitude, longitude));
        setIsLoading(false);
        setPermissionGranted(true);
      },
      (err) => {
        setError(`Error getting location: ${err.message}`);
        setIsLoading(false);
        setPermissionGranted(false);
      }
    );
  };

  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then(permissionStatus => {
        if (permissionStatus.state === 'granted') {
          handleFetchLocation();
        } else {
          setIsLoading(false);
          setPermissionGranted(false);
        }
        permissionStatus.onchange = () => {
          if (permissionStatus.state === 'granted') {
            handleFetchLocation();
          } else {
            setPermissionGranted(false);
            setLocation(null);
            setSupermarkets([]);
            setIsLoading(false);
          }
        };
      });
    } else {
      handleFetchLocation();
    }
  }, []);

  const mapContainerStyle = useMemo(() => ({
    width: '100%',
    height: '400px',
    borderRadius: 'var(--radius)',
  }), []);

  const renderContent = () => {
    if (loadError) {
      return <p className="text-destructive text-sm text-center">Error loading maps. Please check your API key.</p>;
    }
    
    if (permissionGranted === false && !isLoading) {
      return (
        <div className="text-center text-muted-foreground">
          <p className="mb-4">Please allow location access to find nearby supermarkets.</p>
          <Button onClick={handleFetchLocation}>
            <MapPin className="mr-2 h-4 w-4" />
            Find Nearby Supermarkets
          </Button>
        </div>
      );
    }
    
    if (isLoading || !isLoaded) {
      return (
        <div className="space-y-4">
            <Skeleton className="h-[400px] w-full" />
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{isLoading ? "Getting your location..." : "Loading map..."}</span>
            </div>
        </div>
      );
    }

    if (error) {
      return <p className="text-destructive text-sm">{error}</p>;
    }

    if (location) {
      return (
        <div className="rounded-lg overflow-hidden border">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={location}
          zoom={14}
        >
          <MarkerF position={location} title="Your Location" />
          {supermarkets.map((store) => (
            <MarkerF
              key={store.id}
              position={store.position}
              title={store.name}
            />
          ))}
        </GoogleMap>
        </div>
      );
    }
    
    return null;
  };


  return (
    <Card className="shadow-lg mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-6 h-6" />
          <span>Nearest Supermarket</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {renderContent()}
      </CardContent>
    </Card>
  );
}
