import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronDown } from 'lucide-react';

interface Country {
  name: string;
  code: string;
  flag: string;
  dialCode: string;
}

interface PhoneInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

const countries: Country[] = [
  { name: "United States", code: "US", flag: "🇺🇸", dialCode: "+1" },
  { name: "United Kingdom", code: "GB", flag: "🇬🇧", dialCode: "+44" },
  { name: "Canada", code: "CA", flag: "🇨🇦", dialCode: "+1" },
  { name: "Australia", code: "AU", flag: "🇦🇺", dialCode: "+61" },
  { name: "Germany", code: "DE", flag: "🇩🇪", dialCode: "+49" },
  { name: "France", code: "FR", flag: "🇫🇷", dialCode: "+33" },
  { name: "Italy", code: "IT", flag: "🇮🇹", dialCode: "+39" },
  { name: "Spain", code: "ES", flag: "🇪🇸", dialCode: "+34" },
  { name: "Netherlands", code: "NL", flag: "🇳🇱", dialCode: "+31" },
  { name: "Belgium", code: "BE", flag: "🇧🇪", dialCode: "+32" },
  { name: "Switzerland", code: "CH", flag: "🇨🇭", dialCode: "+41" },
  { name: "Austria", code: "AT", flag: "🇦🇹", dialCode: "+43" },
  { name: "Sweden", code: "SE", flag: "🇸🇪", dialCode: "+46" },
  { name: "Norway", code: "NO", flag: "🇳🇴", dialCode: "+47" },
  { name: "Denmark", code: "DK", flag: "🇩🇰", dialCode: "+45" },
  { name: "Finland", code: "FI", flag: "🇫🇮", dialCode: "+358" },
  { name: "Poland", code: "PL", flag: "🇵🇱", dialCode: "+48" },
  { name: "Czech Republic", code: "CZ", flag: "🇨🇿", dialCode: "+420" },
  { name: "Hungary", code: "HU", flag: "🇭🇺", dialCode: "+36" },
  { name: "Romania", code: "RO", flag: "🇷🇴", dialCode: "+40" },
  { name: "Bulgaria", code: "BG", flag: "🇧🇬", dialCode: "+359" },
  { name: "Croatia", code: "HR", flag: "🇭🇷", dialCode: "+385" },
  { name: "Greece", code: "GR", flag: "🇬🇷", dialCode: "+30" },
  { name: "Portugal", code: "PT", flag: "🇵🇹", dialCode: "+351" },
  { name: "Ireland", code: "IE", flag: "🇮🇪", dialCode: "+353" },
  { name: "Israel", code: "IL", flag: "🇮🇱", dialCode: "+972" },
  { name: "Turkey", code: "TR", flag: "🇹🇷", dialCode: "+90" },
  { name: "Russia", code: "RU", flag: "🇷🇺", dialCode: "+7" },
  { name: "Ukraine", code: "UA", flag: "🇺🇦", dialCode: "+380" },
  { name: "India", code: "IN", flag: "🇮🇳", dialCode: "+91" },
  { name: "China", code: "CN", flag: "🇨🇳", dialCode: "+86" },
  { name: "Japan", code: "JP", flag: "🇯🇵", dialCode: "+81" },
  { name: "South Korea", code: "KR", flag: "🇰🇷", dialCode: "+82" },
  { name: "Singapore", code: "SG", flag: "🇸🇬", dialCode: "+65" },
  { name: "Malaysia", code: "MY", flag: "🇲🇾", dialCode: "+60" },
  { name: "Thailand", code: "TH", flag: "🇹🇭", dialCode: "+66" },
  { name: "Philippines", code: "PH", flag: "🇵🇭", dialCode: "+63" },
  { name: "Indonesia", code: "ID", flag: "🇮🇩", dialCode: "+62" },
  { name: "Vietnam", code: "VN", flag: "🇻🇳", dialCode: "+84" },
  { name: "Bangladesh", code: "BD", flag: "🇧🇩", dialCode: "+880" },
  { name: "Pakistan", code: "PK", flag: "🇵🇰", dialCode: "+92" },
  { name: "Iran", code: "IR", flag: "🇮🇷", dialCode: "+98" },
  { name: "Iraq", code: "IQ", flag: "🇮🇶", dialCode: "+964" },
  { name: "Saudi Arabia", code: "SA", flag: "🇸🇦", dialCode: "+966" },
  { name: "United Arab Emirates", code: "AE", flag: "🇦🇪", dialCode: "+971" },
  { name: "Qatar", code: "QA", flag: "🇶🇦", dialCode: "+974" },
  { name: "Kuwait", code: "KW", flag: "🇰🇼", dialCode: "+965" },
  { name: "Lebanon", code: "LB", flag: "🇱🇧", dialCode: "+961" },
  { name: "Jordan", code: "JO", flag: "🇯🇴", dialCode: "+962" },
  { name: "Egypt", code: "EG", flag: "🇪🇬", dialCode: "+20" },
  { name: "Morocco", code: "MA", flag: "🇲🇦", dialCode: "+212" },
  { name: "Algeria", code: "DZ", flag: "🇩🇿", dialCode: "+213" },
  { name: "South Africa", code: "ZA", flag: "🇿🇦", dialCode: "+27" },
  { name: "Nigeria", code: "NG", flag: "🇳🇬", dialCode: "+234" },
  { name: "Kenya", code: "KE", flag: "🇰🇪", dialCode: "+254" },
  { name: "Brazil", code: "BR", flag: "🇧🇷", dialCode: "+55" },
  { name: "Argentina", code: "AR", flag: "🇦🇷", dialCode: "+54" },
  { name: "Chile", code: "CL", flag: "🇨🇱", dialCode: "+56" },
  { name: "Colombia", code: "CO", flag: "🇨🇴", dialCode: "+57" },
  { name: "Peru", code: "PE", flag: "🇵🇪", dialCode: "+51" },
  { name: "Mexico", code: "MX", flag: "🇲🇽", dialCode: "+52" },
  { name: "New Zealand", code: "NZ", flag: "🇳🇿", dialCode: "+64" },
  { name: "Afghanistan", code: "AF", flag: "🇦🇫", dialCode: "+93" },
  { name: "Albania", code: "AL", flag: "🇦🇱", dialCode: "+355" }
];

// Common country codes for auto-detection
const countryCodePatterns: { [key: string]: string } = {
  "1": "+1", // US/Canada
  "44": "+44", // UK
  "33": "+33", // France
  "49": "+49", // Germany
  "39": "+39", // Italy
  "34": "+34", // Spain
  "31": "+31", // Netherlands
  "32": "+32", // Belgium
  "41": "+41", // Switzerland
  "43": "+43", // Austria
  "46": "+46", // Sweden
  "47": "+47", // Norway
  "45": "+45", // Denmark
  "358": "+358", // Finland
  "48": "+48", // Poland
  "420": "+420", // Czech Republic
  "36": "+36", // Hungary
  "40": "+40", // Romania
  "359": "+359", // Bulgaria
  "385": "+385", // Croatia
  "30": "+30", // Greece
  "351": "+351", // Portugal
  "353": "+353", // Ireland
  "972": "+972", // Israel
  "90": "+90", // Turkey
  "7": "+7", // Russia
  "380": "+380", // Ukraine
  "91": "+91", // India
  "86": "+86", // China
  "81": "+81", // Japan
  "82": "+82", // South Korea
  "65": "+65", // Singapore
  "60": "+60", // Malaysia
  "66": "+66", // Thailand
  "63": "+63", // Philippines
  "62": "+62", // Indonesia
  "84": "+84", // Vietnam
  "880": "+880", // Bangladesh
  "92": "+92", // Pakistan
  "98": "+98", // Iran
  "964": "+964", // Iraq
  "966": "+966", // Saudi Arabia
  "971": "+971", // UAE
  "974": "+974", // Qatar
  "965": "+965", // Kuwait
  "961": "+961", // Lebanon
  "962": "+962", // Jordan
  "20": "+20", // Egypt
  "212": "+212", // Morocco
  "213": "+213", // Algeria
  "27": "+27", // South Africa
  "234": "+234", // Nigeria
  "254": "+254", // Kenya
  "55": "+55", // Brazil
  "54": "+54", // Argentina
  "56": "+56", // Chile
  "57": "+57", // Colombia
  "51": "+51", // Peru
  "52": "+52", // Mexico
  "64": "+64", // New Zealand
  "93": "+93", // Afghanistan
  "355": "+355" // Albania
};

export default function PhoneInput({ value = "", onChange, placeholder = "Enter phone number", required = false }: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]); // Default to US
  const [phoneNumber, setPhoneNumber] = useState("");

  // Auto-detect country code from phone number
  const detectCountryFromNumber = (number: string) => {
    // Remove all non-digits
    const digits = number.replace(/\D/g, '');
    
    // Check for country code patterns
    for (const [code, dialCode] of Object.entries(countryCodePatterns)) {
      if (digits.startsWith(code)) {
        const country = countries.find(c => c.dialCode === dialCode);
        if (country) {
          setSelectedCountry(country);
          // Remove the country code from the number
          const remainingNumber = digits.substring(code.length);
          setPhoneNumber(remainingNumber);
          onChange?.(dialCode + remainingNumber);
          return;
        }
      }
    }
    
    // If no country code detected, treat as local number
    setPhoneNumber(digits);
    onChange?.(selectedCountry.dialCode + digits);
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // If input starts with +, try to detect country
    if (inputValue.startsWith('+')) {
      detectCountryFromNumber(inputValue.substring(1));
    } else {
      // Remove non-digits and limit length
      const digits = inputValue.replace(/\D/g, '').substring(0, 15);
      setPhoneNumber(digits);
      onChange?.(selectedCountry.dialCode + digits);
    }
  };

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      onChange?.(country.dialCode + phoneNumber);
    }
  };

  // Initialize from value prop
  useEffect(() => {
    if (value && value !== selectedCountry.dialCode + phoneNumber) {
      detectCountryFromNumber(value);
    }
  }, [value]);

  return (
    <div className="space-y-2">
      <Label htmlFor="phone-input">Phone Number {!required && "(Optional)"}</Label>
      <div className="flex gap-2">
        <Select value={selectedCountry.code} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-48 bg-background border-input">
            <SelectValue>
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedCountry.flag}</span>
                <span className="text-sm font-medium">{selectedCountry.dialCode}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-background border-border shadow-lg z-50 max-h-60">
            {countries.map((country) => (
              <SelectItem 
                key={country.code} 
                value={country.code}
                className="flex items-center gap-2 hover:bg-accent focus:bg-accent"
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="text-lg">{country.flag}</span>
                  <span className="text-sm truncate flex-1">{country.name}</span>
                  <span className="text-sm text-muted-foreground font-mono">{country.dialCode}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Input
          id="phone-input"
          type="tel"
          value={phoneNumber}
          onChange={handlePhoneNumberChange}
          placeholder={placeholder}
          className="flex-1"
          required={required}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Enter your phone number. Country code will be auto-detected if you include it.
      </p>
    </div>
  );
}