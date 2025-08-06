import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Country {
  name: string;
  code: string;
  flag: string;
  dialCode: string;
  format?: string; // Phone number format pattern
}

interface PhoneInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

const countries: Country[] = [
  { name: "United States", code: "US", flag: "🇺🇸", dialCode: "+1", format: "XXX-XXX-XXXX" },
  { name: "United Kingdom", code: "GB", flag: "🇬🇧", dialCode: "+44", format: "XXXX XXX XXXX" },
  { name: "Canada", code: "CA", flag: "🇨🇦", dialCode: "+1", format: "XXX-XXX-XXXX" },
  { name: "Australia", code: "AU", flag: "🇦🇺", dialCode: "+61", format: "XXX XXX XXX" },
  { name: "Germany", code: "DE", flag: "🇩🇪", dialCode: "+49", format: "XXX XXXXXXX" },
  { name: "France", code: "FR", flag: "🇫🇷", dialCode: "+33", format: "X XX XX XX XX" },
  { name: "Italy", code: "IT", flag: "🇮🇹", dialCode: "+39", format: "XXX XXX XXXX" },
  { name: "Spain", code: "ES", flag: "🇪🇸", dialCode: "+34", format: "XXX XXX XXX" },
  { name: "Netherlands", code: "NL", flag: "🇳🇱", dialCode: "+31", format: "X XXXX XXXX" },
  { name: "Belgium", code: "BE", flag: "🇧🇪", dialCode: "+32", format: "XXX XX XX XX" },
  { name: "Switzerland", code: "CH", flag: "🇨🇭", dialCode: "+41", format: "XX XXX XX XX" },
  { name: "Austria", code: "AT", flag: "🇦🇹", dialCode: "+43", format: "XXX XXXXXXX" },
  { name: "Sweden", code: "SE", flag: "🇸🇪", dialCode: "+46", format: "XX XXX XX XX" },
  { name: "Norway", code: "NO", flag: "🇳🇴", dialCode: "+47", format: "XXX XX XXX" },
  { name: "Denmark", code: "DK", flag: "🇩🇰", dialCode: "+45", format: "XX XX XX XX" },
  { name: "Finland", code: "FI", flag: "🇫🇮", dialCode: "+358", format: "XX XXX XXXX" },
  { name: "Poland", code: "PL", flag: "🇵🇱", dialCode: "+48", format: "XXX XXX XXX" },
  { name: "Czech Republic", code: "CZ", flag: "🇨🇿", dialCode: "+420", format: "XXX XXX XXX" },
  { name: "Hungary", code: "HU", flag: "🇭🇺", dialCode: "+36", format: "XX XXX XXXX" },
  { name: "Romania", code: "RO", flag: "🇷🇴", dialCode: "+40", format: "XXX XXX XXX" },
  { name: "Bulgaria", code: "BG", flag: "🇧🇬", dialCode: "+359", format: "XX XXX XXXX" },
  { name: "Croatia", code: "HR", flag: "🇭🇷", dialCode: "+385", format: "XX XXX XXXX" },
  { name: "Greece", code: "GR", flag: "🇬🇷", dialCode: "+30", format: "XXX XXX XXXX" },
  { name: "Portugal", code: "PT", flag: "🇵🇹", dialCode: "+351", format: "XXX XXX XXX" },
  { name: "Ireland", code: "IE", flag: "🇮🇪", dialCode: "+353", format: "XX XXX XXXX" },
  { name: "Israel", code: "IL", flag: "🇮🇱", dialCode: "+972", format: "XX-XXX-XXXX" },
  { name: "Turkey", code: "TR", flag: "🇹🇷", dialCode: "+90", format: "XXX XXX XX XX" },
  { name: "Russia", code: "RU", flag: "🇷🇺", dialCode: "+7", format: "XXX XXX-XX-XX" },
  { name: "Ukraine", code: "UA", flag: "🇺🇦", dialCode: "+380", format: "XX XXX XX XX" },
  { name: "India", code: "IN", flag: "🇮🇳", dialCode: "+91", format: "XXXXX XXXXX" },
  { name: "China", code: "CN", flag: "🇨🇳", dialCode: "+86", format: "XXX XXXX XXXX" },
  { name: "Japan", code: "JP", flag: "🇯🇵", dialCode: "+81", format: "XX-XXXX-XXXX" },
  { name: "South Korea", code: "KR", flag: "🇰🇷", dialCode: "+82", format: "XX-XXXX-XXXX" },
  { name: "Singapore", code: "SG", flag: "🇸🇬", dialCode: "+65", format: "XXXX XXXX" },
  { name: "Malaysia", code: "MY", flag: "🇲🇾", dialCode: "+60", format: "XX-XXX XXXX" },
  { name: "Thailand", code: "TH", flag: "🇹🇭", dialCode: "+66", format: "XX XXX XXXX" },
  { name: "Philippines", code: "PH", flag: "🇵🇭", dialCode: "+63", format: "XXX XXX XXXX" },
  { name: "Indonesia", code: "ID", flag: "🇮🇩", dialCode: "+62", format: "XXX-XXXX-XXXX" },
  { name: "Vietnam", code: "VN", flag: "🇻🇳", dialCode: "+84", format: "XXX XXX XXXX" },
  { name: "Bangladesh", code: "BD", flag: "🇧🇩", dialCode: "+880", format: "XXXX-XXXXXX" },
  { name: "Pakistan", code: "PK", flag: "🇵🇰", dialCode: "+92", format: "XXX-XXXXXXX" },
  { name: "Iran", code: "IR", flag: "🇮🇷", dialCode: "+98", format: "XXX XXX XXXX" },
  { name: "Iraq", code: "IQ", flag: "🇮🇶", dialCode: "+964", format: "XXX XXX XXXX" },
  { name: "Saudi Arabia", code: "SA", flag: "🇸🇦", dialCode: "+966", format: "XX XXX XXXX" },
  { name: "United Arab Emirates", code: "AE", flag: "🇦🇪", dialCode: "+971", format: "XX XXX XXXX" },
  { name: "Qatar", code: "QA", flag: "🇶🇦", dialCode: "+974", format: "XXXX XXXX" },
  { name: "Kuwait", code: "KW", flag: "🇰🇼", dialCode: "+965", format: "XXXX XXXX" },
  { name: "Lebanon", code: "LB", flag: "🇱🇧", dialCode: "+961", format: "XX XXX XXX" },
  { name: "Jordan", code: "JO", flag: "🇯🇴", dialCode: "+962", format: "X XXXX XXXX" },
  { name: "Egypt", code: "EG", flag: "🇪🇬", dialCode: "+20", format: "XXX XXX XXXX" },
  { name: "Morocco", code: "MA", flag: "🇲🇦", dialCode: "+212", format: "XXX-XXXXXX" },
  { name: "Algeria", code: "DZ", flag: "🇩🇿", dialCode: "+213", format: "XXX XX XX XX" },
  { name: "South Africa", code: "ZA", flag: "🇿🇦", dialCode: "+27", format: "XX XXX XXXX" },
  { name: "Nigeria", code: "NG", flag: "🇳🇬", dialCode: "+234", format: "XXX XXX XXXX" },
  { name: "Kenya", code: "KE", flag: "🇰🇪", dialCode: "+254", format: "XXX XXXXXX" },
  { name: "Brazil", code: "BR", flag: "🇧🇷", dialCode: "+55", format: "XX XXXXX-XXXX" },
  { name: "Argentina", code: "AR", flag: "🇦🇷", dialCode: "+54", format: "XX XXXX-XXXX" },
  { name: "Chile", code: "CL", flag: "🇨🇱", dialCode: "+56", format: "X XXXX XXXX" },
  { name: "Colombia", code: "CO", flag: "🇨🇴", dialCode: "+57", format: "XXX XXXXXXX" },
  { name: "Peru", code: "PE", flag: "🇵🇪", dialCode: "+51", format: "XXX XXX XXX" },
  { name: "Mexico", code: "MX", flag: "🇲🇽", dialCode: "+52", format: "XX XXXX XXXX" },
  { name: "New Zealand", code: "NZ", flag: "🇳🇿", dialCode: "+64", format: "XX XXX XXXX" },
  { name: "Afghanistan", code: "AF", flag: "🇦🇫", dialCode: "+93", format: "XX XXX XXXX" },
  { name: "Albania", code: "AL", flag: "🇦🇱", dialCode: "+355", format: "XX XXX XXXX" }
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
  console.log("PhoneInput rendering", { value, placeholder, required });
  console.log("Countries array:", countries);
  
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]); // Default to US
  const [phoneNumber, setPhoneNumber] = useState("");
  const [open, setOpen] = useState(false);

  console.log("Component state:", { selectedCountry, phoneNumber, open });

  // Format phone number according to country pattern
  const formatPhoneNumber = (number: string, format?: string) => {
    if (!format) return number;
    
    const digits = number.replace(/\D/g, '');
    let formatted = '';
    let digitIndex = 0;
    
    for (let i = 0; i < format.length && digitIndex < digits.length; i++) {
      if (format[i] === 'X') {
        formatted += digits[digitIndex];
        digitIndex++;
      } else {
        formatted += format[i];
      }
    }
    
    return formatted;
  };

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
          const formattedNumber = formatPhoneNumber(remainingNumber, country.format);
          setPhoneNumber(formattedNumber);
          onChange?.(dialCode + ' ' + formattedNumber);
          return;
        }
      }
    }
    
    // If no country code detected, treat as local number
    const formattedNumber = formatPhoneNumber(digits, selectedCountry.format);
    setPhoneNumber(formattedNumber);
    onChange?.(selectedCountry.dialCode + ' ' + formattedNumber);
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // If input starts with +, try to detect country
    if (inputValue.startsWith('+')) {
      detectCountryFromNumber(inputValue.substring(1));
    } else {
      // Remove all non-digits and limit length
      const digits = inputValue.replace(/\D/g, '').substring(0, 15);
      const formattedNumber = formatPhoneNumber(digits, selectedCountry.format);
      setPhoneNumber(formattedNumber);
      onChange?.(selectedCountry.dialCode + ' ' + formattedNumber);
    }
  };

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    const formattedNumber = formatPhoneNumber(phoneNumber.replace(/\D/g, ''), country.format);
    setPhoneNumber(formattedNumber);
    onChange?.(country.dialCode + ' ' + formattedNumber);
    setOpen(false);
  };

  // Initialize from value prop
  useEffect(() => {
    if (value && value !== selectedCountry.dialCode + ' ' + phoneNumber) {
      if (value.startsWith('+')) {
        detectCountryFromNumber(value.substring(1));
      }
    }
  }, [value]);

  return (
    <div className="space-y-2">
      <Label htmlFor="phone-input">Phone Number {required && "*"}</Label>
      <div className="flex border border-input rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              role="combobox"
              aria-expanded={open}
              className="w-32 justify-between border-0 border-r border-input rounded-none bg-background hover:bg-accent text-foreground"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedCountry.flag}</span>
                <span className="text-sm font-medium">{selectedCountry.dialCode}</span>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 bg-popover border-border shadow-lg z-50">
            <Command>
              <CommandInput 
                placeholder="Search countries..." 
                className="h-9 border-0"
              />
              <CommandList>
                <CommandEmpty>No country found.</CommandEmpty>
                <CommandGroup className="max-h-60 overflow-auto">
                  {countries.map((country) => (
                    <CommandItem
                      key={country.code}
                      value={`${country.name} ${country.dialCode}`}
                      onSelect={() => handleCountrySelect(country)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <span className="text-lg">{country.flag}</span>
                      <span className="text-sm truncate flex-1">{country.name}</span>
                      <span className="text-sm text-muted-foreground font-mono">{country.dialCode}</span>
                      <Check
                        className={cn(
                          "h-4 w-4",
                          selectedCountry.code === country.code ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        
        <Input
          id="phone-input"
          type="tel"
          value={phoneNumber}
          onChange={handlePhoneNumberChange}
          placeholder={placeholder}
          className="flex-1 border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0"
          required={required}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Enter your phone number. Country code will be auto-detected if you include it.
      </p>
    </div>
  );
}