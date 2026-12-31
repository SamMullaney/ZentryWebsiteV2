import { useEffect, useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Mail, Phone, MapPin, Clock, CheckCircle2 } from "lucide-react";

export function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    service: "",
    message: "",
    _honeypot: "",
  });

  const thankYouRef = useRef<HTMLHeadingElement>(null);

  // The thank-you screen is much shorter than the form, so the old scroll position would hide it.
  useEffect(() => {
    if (!submitted) return;
    window.scrollTo(0, 0);
    thankYouRef.current?.focus({ preventScroll: true });
  }, [submitted]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.error ?? `Server error (${res.status}). Please try again.`);
      } else {
        setSubmitted(true);
        handleChange("message", "");
      }
    } catch {
      setSubmitError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email",
      details: "sammullaney@zentrytechnologies.com",
      link: "mailto:sammullaney@zentrytechnologies.com"
    },
    {
      icon: Phone,
      title: "Phone",
      details: "+1 (860) 934-3322",
      link: "tel:+18609343322"
    },
    {
      icon: MapPin,
      title: "Location",
      details: "Newark, DE",
      link: null
    },
    {
      icon: Clock,
      title: "Business Hours",
      details: "Mon-Fri: 9AM - 6PM ET",
      link: null
    }
  ];

  if (submitted) {
    return (
      <div className="flex flex-col min-h-[80vh] items-center justify-center py-20">
        <div className="text-backdrop max-w-md mx-auto px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-500" />
          </div>
          <h2 ref={thankYouRef} tabIndex={-1} className="text-3xl mb-4 outline-none">Thank You!</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We've received your message and will get back to you within 24 hours.
          </p>
          <Button onClick={() => setSubmitted(false)}>Send Another Message</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-backdrop text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-6xl mb-6">
              Get in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                Touch
              </span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Ready to transform your business with AI automation? Let's discuss your project and 
              how we can help you achieve your goals.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <h2 className="text-backdrop w-fit text-3xl mb-6">Send us a Message</h2>
              {/* No lift: the form should not move while someone is using it */}
              <Card className="motion-safe:hover:translate-y-0">
                <CardHeader>
                  <CardTitle>Request a Consultation</CardTitle>
                  <CardDescription>
                    Fill out the form below and we'll get back to you within 24 hours.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          required
                          maxLength={200}
                          value={formData.name}
                          onChange={(e) => handleChange("name", e.target.value)}
                          placeholder="John Doe"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          maxLength={254}
                          value={formData.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                          placeholder="john@company.com"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company">Company Name</Label>
                        <Input
                          id="company"
                          maxLength={200}
                          value={formData.company}
                          onChange={(e) => handleChange("company", e.target.value)}
                          placeholder="Your Company"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          maxLength={50}
                          value={formData.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="service">Service Interest</Label>
                      <Select
                        value={formData.service}
                        onValueChange={(value) => handleChange("service", value)}
                      >
                        <SelectTrigger id="service">
                          <SelectValue placeholder="Select a service" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="chatbot">AI Chatbot Development</SelectItem>
                          <SelectItem value="automation">Process Automation</SelectItem>
                          <SelectItem value="analytics">Data Analytics & Insights</SelectItem>
                          <SelectItem value="document">Document Processing</SelectItem>
                          <SelectItem value="communication">Customer Communication</SelectItem>
                          <SelectItem value="content">Content Generation</SelectItem>
                          <SelectItem value="other">Other / Not Sure</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        required
                        maxLength={5000}
                        value={formData.message}
                        onChange={(e) => handleChange("message", e.target.value)}
                        placeholder="Tell us about your project and automation needs..."
                        rows={6}
                      />
                    </div>

                    {/* Honeypot — hidden from users, catches bots that fill every field */}
                    <input
                      type="text"
                      name="_honeypot"
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData._honeypot}
                      onChange={(e) => handleChange("_honeypot", e.target.value)}
                    />

                    {submitError && (
                      <p className="text-sm text-destructive">{submitError}</p>
                    )}

                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Contact Information */}
            <div>
              <h2 className="text-backdrop w-fit text-3xl mb-6">Contact Information</h2>
              <div className="space-y-6 mb-8">
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  const content = (
                    <Card className="flex-row items-start gap-4 p-4 [--glow-height:60px]">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{info.title}</h3>
                        <p className="text-muted-foreground wrap-anywhere">{info.details}</p>
                      </div>
                    </Card>
                  );

                  return info.link ? (
                    <a
                      key={index}
                      href={info.link}
                      className="block rounded-xl"
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={index}>{content}</div>
                  );
                })}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Why Choose Us?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#4169e1]" />
                    <p className="text-sm text-muted-foreground">
                      Free initial consultation to understand your needs
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#4169e1]" />
                    <p className="text-sm text-muted-foreground">
                      Custom solutions tailored to your business
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#4169e1]" />
                    <p className="text-sm text-muted-foreground">
                      Ongoing support and optimization
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#4169e1]" />
                    <p className="text-sm text-muted-foreground">
                      Direct access to the team building your solution
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-backdrop w-fit mx-auto text-3xl text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How long does a typical project take?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Project timelines vary based on complexity, but most automation projects are 
                  completed within 4-8 weeks from initial consultation to deployment.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What is the cost of your services?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  We offer flexible pricing based on project scope and requirements. Contact us 
                  for a free consultation and custom quote tailored to your needs.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Do you provide ongoing support?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Yes! We offer various support packages including monitoring, maintenance, and 
                  optimization to ensure your automation continues to deliver value.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
