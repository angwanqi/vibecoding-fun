"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin } from "lucide-react";

interface Supermarket {
  id: string;
  name: string;
  distance: string;
}

const mockSupermarkets: Supermarket[] = [
    { id: "sm1", name: "Fresh Foods Market", distance: "0.5 miles" },
    { id: "sm2", name: "The Corner Store", distance: "0.8 miles" },
    { id: "sm3", name: "Grocer's Heaven", distance: "1.2 miles" },
    { id: "sm4", name: "SuperMart", distance: "1.5 miles" },
];


export function NearbySupermarket() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  const handleFetchLocation = () => {
    setIsLoading(true);
    setError(null);
    setSupermarkets([]);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        // In a real app, you would use the coordinates to query a mapping API.
        // For this demo, we'll just return a mock list.
        setSupermarkets(mockSupermarkets);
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
    // Check for permissions on mount
    if (navigator.permissions) {
        navigator.permissions.query({ name: 'geolocation' }).then(permissionStatus => {
            if (permissionStatus.state === 'granted') {
                handleFetchLocation();
            } else {
                setPermissionGranted(false);
            }
            permissionStatus.onchange = () => {
                if(permissionStatus.state === 'granted') {
                    handleFetchLocation();
                } else {
                    setPermissionGranted(false);
                    setLocation(null);
                    setSupermarkets([]);
                }
            };
        });
    } else {
        // Fallback for browsers that don't support Permissions API
        handleFetchLocation();
    }
  }, []);

  return (
    <Card className="shadow-lg mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-6 h-6" />
          <span>Nearest Supermarket</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {permissionGranted === false && !isLoading && (
            <div className="text-center text-muted-foreground">
                <p className="mb-4">Please allow location access to find nearby supermarkets.</p>
                <Button onClick={handleFetchLocation}>
                    <MapPin className="mr-2 h-4 w-4" />
                    Find Nearby Supermarkets
                </Button>
            </div>
        )}
        {isLoading && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Searching for supermarkets...</span>
          </div>
        )}
        {error && <p className="text-destructive text-sm">{error}</p>}
        {supermarkets.length > 0 && (
          <ul className="space-y-3">
            {supermarkets.map((store) => (
              <li key={store.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-muted/50">
                <span>{store.name}</span>
                <span className="font-semibold text-primary">{store.distance}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
