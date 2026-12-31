import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import {
  Bot,
  Workflow,
  BarChart3,
  Database,
  MessageSquare,
  FileSearch,
  Sparkles,
  ArrowRight,
  Check
} from "lucide-react";

export function Services() {
  const services = [
    {
      icon: Bot,
      title: "AI Chatbot Development",
      description: "Custom AI-powered chatbots for customer service, sales, and support.",
      features: [
        "Natural language processing",
        "Multi-channel integration",
        "24/7 automated support",
        "Seamless handoff to human agents",
        "Analytics and insights"
      ]
    },
    {
      icon: Workflow,
      title: "Process Automation",
      description: "Streamline repetitive tasks and workflows with intelligent automation.",
      features: [
        "Custom workflow design",
        "System integrations",
        "Error handling and monitoring",
        "Scalable infrastructure",
        "Real-time notifications"
      ]
    },
    {
      icon: BarChart3,
      title: "Data Analytics & Insights",
      description: "Transform raw data into actionable insights with AI-powered analytics.",
      features: [
        "Automated data collection",
        "Predictive analytics",
        "Custom dashboards",
        "Real-time reporting",
        "AI-driven recommendations"
      ]
    },
    {
      icon: Database,
      title: "Document Processing",
      description: "Automate document extraction, classification, and processing.",
      features: [
        "OCR and text extraction",
        "Intelligent classification",
        "Data validation",
        "Multi-format support",
        "Secure storage"
      ]
    },
    {
      icon: MessageSquare,
      title: "Customer Communication",
      description: "Automated email, SMS, and messaging systems for customer engagement.",
      features: [
        "Personalized messaging",
        "Multi-channel campaigns",
        "Response automation",
        "Sentiment analysis",
        "A/B testing"
      ]
    },
    {
      icon: FileSearch,
      title: "Content Generation",
      description: "AI-powered content creation for marketing, reports, and documentation.",
      features: [
        "Automated content writing",
        "SEO optimization",
        "Brand voice consistency",
        "Multi-language support",
        "Quality assurance"
      ]
    }
  ];

  const industries = [
    {
      name: "E-Commerce",
      description: "Inventory management, customer service automation, personalized recommendations",
      examples: ["Order processing", "Chatbot support", "Product recommendations"]
    },
    {
      name: "Healthcare",
      description: "Appointment scheduling, patient communication, data management",
      examples: ["Appointment reminders", "Patient intake", "Medical record processing"]
    },
    {
      name: "Finance",
      description: "Document processing, fraud detection, customer onboarding",
      examples: ["Invoice processing", "Risk assessment", "Compliance monitoring"]
    },
    {
      name: "Real Estate",
      description: "Lead qualification, property management, client communication",
      examples: ["Lead nurturing", "Inquiry responses", "Document generation"]
    },
    {
      name: "Professional Services",
      description: "Project management, client communication, reporting automation",
      examples: ["Time tracking", "Report generation", "Client updates"]
    },
    {
      name: "Retail",
      description: "Customer engagement, inventory tracking, sales analytics",
      examples: ["Customer support", "Stock alerts", "Sales forecasting"]
    }
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-backdrop text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-6xl mb-6">
              AI Automation{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                Services
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              From intelligent chatbots to complete workflow automation, we build custom AI solutions 
              tailored to your business needs.
            </p>
            <Button size="lg" asChild>
              <Link to="/contact">
                Start Your Project <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-backdrop w-fit mx-auto text-center mb-16">
            <h2 className="text-3xl lg:text-4xl mb-4">Our Services</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive AI automation solutions designed to transform your business operations.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle>{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {service.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-backdrop w-fit mx-auto text-center mb-16">
            <h2 className="text-3xl lg:text-4xl mb-4">Our Process</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A proven methodology to deliver AI solutions that drive real results.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-backdrop text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl font-bold">1</span>
              </div>
              <h3 className="font-semibold mb-2">Discovery</h3>
              <p className="text-sm text-muted-foreground">
                We analyze your business processes and identify automation opportunities.
              </p>
            </div>
            <div className="text-backdrop text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl font-bold">2</span>
              </div>
              <h3 className="font-semibold mb-2">Design</h3>
              <p className="text-sm text-muted-foreground">
                Custom solution architecture tailored to your specific requirements.
              </p>
            </div>
            <div className="text-backdrop text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl font-bold">3</span>
              </div>
              <h3 className="font-semibold mb-2">Development</h3>
              <p className="text-sm text-muted-foreground">
                Agile development with regular updates and testing throughout.
              </p>
            </div>
            <div className="text-backdrop text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl font-bold">4</span>
              </div>
              <h3 className="font-semibold mb-2">Deploy & Support</h3>
              <p className="text-sm text-muted-foreground">
                Seamless deployment with ongoing support and optimization.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Industries Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-backdrop w-fit mx-auto text-center mb-16">
            <h2 className="text-3xl lg:text-4xl mb-4">Industries We Serve</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tailored AI automation solutions for diverse industries and business models.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {industries.map((industry, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    {industry.name}
                  </CardTitle>
                  <CardDescription>{industry.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {industry.examples.map((example, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {example}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl border border-white bg-white/80 px-6 py-16 text-center shadow-[0_24px_60px_-20px_rgb(65_105_225/0.4),0_1px_4px_rgb(0_0_0/0.05)]">
            <div
              aria-hidden
              className="absolute -bottom-40 left-1/2 -z-10 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#2d5fff] via-[#f06eaf] to-[#ffaa14] opacity-35 blur-3xl"
            />
            <h2 className="text-3xl lg:text-4xl mb-4">
              Ready to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                Automate
              </span>{" "}
              Your Business?
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              Let's build a custom AI solution that transforms your operations and drives growth.
            </p>
            <Button size="lg" asChild>
              <Link to="/contact">
                Get Started Today <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
