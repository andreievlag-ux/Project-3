/* ==========================================================================
   Curriculum Data: Web Services & Service Integration
   Covers LMS (6 Modules), PPT (3 Decks / 19 Slides), Activities (4 Tasks)
   ========================================================================== */

window.COURSE_DATA = {
  lmsModules: [
    {
      id: "mod-1",
      number: "01",
      title: "Conceptual Foundations of Distributed Service Integration",
      shortTitle: "Foundations: APIs, REST & SOAP",
      duration: "12 min read",
      relatedDeckId: "deck-1",
      relatedActivityId: "act-quiz",
      summary:
        "Examine how distributed systems exchange data across heterogeneous platforms, why all web services are APIs (but not vice versa), and the core divide between REST as an architectural style and SOAP as a strict messaging protocol.",
      outline: [
        "1.1 Web Services vs. General APIs",
        "1.2 Architectural Style (REST) vs. Messaging Protocol (SOAP)",
        "1.3 Core Structural Comparison Matrix"
      ],
      sections: [
        {
          heading: "1.1 Web Services vs. General Application Programming Interfaces",
          paragraphs: [
            "In modern software engineering, distributed systems rely on standardized communication interfaces to exchange data seamlessly across heterogeneous platforms, programming languages, and network boundaries.",
            "Web services represent a specialized subset of Application Programming Interfaces (APIs) designed specifically to facilitate web-based interoperability using standard internet protocols. While all web services are APIs, not all APIs are web services—web services specifically leverage network protocols such as HTTP, HTTPS, or SMTP to transmit structured messages between remote clients and server infrastructure."
          ],
          callout: {
            title: "Core Rule of Thumb",
            text: "An in-process library interface (such as a local SDK call) is an API, whereas a web service always communicates over a network transport protocol like HTTP/HTTPS or SMTP."
          }
        },
        {
          heading: "1.2 Architectural Style vs. Strict Messaging Protocol",
          paragraphs: [
            "The evolution of distributed service integration has produced two dominant methodologies: Representational State Transfer (REST) and Simple Object Access Protocol (SOAP). Distinguishing between an architectural style and a strict messaging protocol is foundational to modern system architecture."
          ],
          bullets: [
            {
              label: "Architectural Styles (REST)",
              text: "Provides high-level design constraints and structural guidelines rather than a rigid specification. Emphasizes resource-centric URI modeling, stateless communications, standard HTTP methods, and lightweight data formats such as JSON."
            },
            {
              label: "Strict Messaging Protocols (SOAP)",
              text: "A formal, standardized messaging protocol defined by strict XML envelope structures, explicit web service interfaces (WSDL), and modular WS-* extensions designed to enforce enterprise governance, transactional integrity, and message-level security."
            }
          ]
        },
        {
          heading: "1.3 Core Structural Comparison",
          paragraphs: [
            "Before diving deeply into each methodology, compare how RESTful Web Services and SOAP Web Services differ across paradigm, formats, contracts, transport, state, security, caching, and error handling:"
          ],
          table: {
            headers: ["Feature Dimension", "RESTful Web Services", "SOAP Web Services"],
            rows: [
              ["Fundamental Paradigm", "Resource-oriented architectural style", "Action-oriented messaging protocol"],
              ["Primary Data Formats", "JSON, XML, Plain Text, HTML", "XML exclusively"],
              ["Contract Definition", "Optional (OpenAPI / AsyncAPI)", "Mandatory (WSDL XML Schemas)"],
              ["Transport Protocols", "Exclusively HTTP / HTTPS", "Protocol-agnostic (HTTP, SMTP, TCP, MSMQ)"],
              ["State Management", "Strictly Stateless", "Supports both Stateful and Stateless patterns"],
              ["Security Standards", "Transport-layer (HTTPS, OAuth 2.0, JWT)", "Message-layer (WS-Security, XML Signatures)"],
              ["Caching Capabilities", "Native HTTP response caching", "Non-native; requires custom application logic"],
              ["Error Handling", "Standard HTTP Status Codes (4xx, 5xx)", "XML element structures (<soap:Fault>)"]
            ]
          }
        }
      ]
    },
    {
      id: "mod-2",
      number: "02",
      title: "RESTful Architecture & Guiding Constraints",
      shortTitle: "REST Constraints & HATEOAS",
      duration: "16 min read",
      relatedDeckId: "deck-1",
      relatedActivityId: "act-uri-lab",
      summary:
        "Master Roy Fielding's six architectural constraints, the CRUD-to-HTTP verb mapping, formal definitions of Safety and Idempotency, resource-centric URI design, and hypermedia controls (HATEOAS).",
      outline: [
        "2.1 The Six Guiding Architectural Constraints",
        "2.2 Explicit Mapping of HTTP Methods & Idempotency",
        "2.3 Resource-Centric URI Design & HATEOAS"
      ],
      sections: [
        {
          heading: "2.1 The Six Guiding Architectural Constraints",
          paragraphs: [
            "Originally formulated by Roy Fielding in his 2000 doctoral dissertation at the University of California, Irvine, Representational State Transfer (REST) was designed to harness the existing capabilities of HTTP and the World Wide Web rather than layering complex messaging frameworks on top of HTTP."
          ],
          bullets: [
            {
              label: "1. Uniform Interface",
              text: "Simplifies and decouples architecture through resource identification (unique URIs), manipulation via representations, self-descriptive messages carrying metadata, and HATEOAS."
            },
            {
              label: "2. Client-Server Separation",
              text: "Enforces strict separation between UI clients and data/business logic servers so web, mobile, and desktop clients evolve independently."
            },
            {
              label: "3. Statelessness",
              text: "Every client request must contain all context and credentials needed to fulfill it. The server stores no client session context between requests, enabling effortless horizontal scaling."
            },
            {
              label: "4. Cacheability",
              text: "Responses must declare whether they are cacheable via standard HTTP headers (Cache-Control, ETag, Last-Modified) so clients and proxies can cache frequent GET responses."
            },
            {
              label: "5. Layered System",
              text: "Allows hierarchical intermediaries (API gateways, reverse proxies, load balancers) without the client needing to know whether it talks to the origin server or an intermediary."
            },
            {
              label: "6. Code on Demand (Optional)",
              text: "Allows server functionality to be extended dynamically by downloading and executing client-side scripts or applets (e.g., JavaScript)."
            }
          ]
        },
        {
          heading: "2.2 Explicit Mapping of HTTP Methods & Idempotency",
          paragraphs: [
            "REST establishes an explicit mapping between CRUD (Create, Read, Update, Delete) operations and standard HTTP verbs. In RESTful design, methods are evaluated based on Safety and Idempotency:"
          ],
          bullets: [
            {
              label: "Safety",
              text: "An HTTP method is safe if executing it produces no side effects on the server. GET, HEAD, and OPTIONS are safe retrieval operations."
            },
            {
              label: "Idempotency",
              text: "An HTTP method is idempotent if executing it multiple times sequentially produces the exact same server state as executing it once. GET, PUT, and DELETE are idempotent, whereas POST is non-idempotent (executing POST three times creates three distinct resources)."
            }
          ],
          codeBlock: {
            label: "HTTP · CRUD & Idempotency Examples",
            code: `# Creating a new resource (Non-idempotent)
POST /v1/users HTTP/1.1
Host: api.example.com
Content-Type: application/json

{ "name": "Alice Smith", "email": "alice@example.com" }

# Retrieving a resource (Safe and Idempotent)
GET /v1/users/12345 HTTP/1.1
Host: api.example.com
Accept: application/json

# Replacing/Updating an existing resource (Idempotent)
PUT /v1/users/12345 HTTP/1.1
Host: api.example.com
Content-Type: application/json

{ "name": "Alice Smith-Jones", "email": "alice.jones@example.com" }

# Deleting a resource (Idempotent)
DELETE /v1/users/12345 HTTP/1.1
Host: api.example.com`
          }
        },
        {
          heading: "2.3 Resource-Centric URI Design & HATEOAS",
          paragraphs: [
            "RESTful APIs identify entities as addressable resources using clean, hierarchical, noun-based Uniform Resource Identifiers (URIs). Best practices dictate using plural lowercase nouns, hyphenating multi-word path segments, and avoiding RPC-style action verbs in URLs (e.g., preferring POST /users over GET /adduser?name=Alice).",
            "Hypermedia as the Engine of Application State (HATEOAS) further requires resource representations to carry dynamic hypermedia links informing clients of allowable state transitions:"
          ],
          codeBlock: {
            label: "JSON · HATEOAS Representation",
            code: `{
  "id": 12345,
  "name": "Alice Smith",
  "status": "active",
  "_links": {
    "self": { "href": "/v1/users/12345" },
    "orders": { "href": "/v1/users/12345/orders" },
    "deactivate": { "href": "/v1/users/12345/deactivate", "method": "POST" }
  }
}`
          }
        }
      ]
    },
    {
      id: "mod-3",
      number: "03",
      title: "The SOAP Protocol, XML Messaging & WSDL Contracts",
      shortTitle: "SOAP, XML & WSDL Contracts",
      duration: "15 min read",
      relatedDeckId: "deck-2",
      relatedActivityId: "act-contract-lab",
      summary:
        "Understand SOAP's W3C-standardized XML Envelope architecture, the four structural elements of a WSDL service contract, and enterprise WS-* standards supporting ACID transactions.",
      outline: [
        "3.1 SOAP XML Envelope Architecture",
        "3.2 Service Contracts via WSDL",
        "3.3 Enterprise WS-* Standards & ACID Support"
      ],
      sections: [
        {
          heading: "3.1 SOAP XML Envelope Architecture",
          paragraphs: [
            "Simple Object Access Protocol (SOAP) is a heavily structured, W3C-standardized messaging protocol designed to exchange XML-encoded messages across distributed network environments. Unlike REST, SOAP enforces formal messaging rules and strict contract definitions."
          ],
          bullets: [
            {
              label: "Envelope (<soap:Envelope>)",
              text: "The mandatory root XML element that wraps the entire message payload and defines XML namespaces."
            },
            {
              label: "Header (<soap:Header> — Optional)",
              text: "Contains processing metadata, security tokens, routing information, and transaction contexts inspected by intermediate nodes before reaching the final application body."
            },
            {
              label: "Body (<soap:Body>)",
              text: "Contains the actual request parameters or response payload corresponding to the operation being invoked."
            },
            {
              label: "Fault (<soap:Fault> — Optional)",
              text: "A specialized structure placed inside the Body to return standardized error codes, sub-codes, detailed fault strings, and stack traces when processing fails."
            }
          ],
          codeBlock: {
            label: "XML · SOAP Message Structure",
            code: `<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">
  <soap:Header>
    <auth:ClientToken xmlns:auth="http://example.com/auth">
      <auth:ClientId>enterprise_client</auth:ClientId>
      <auth:Token>encrypted_token_value</auth:Token>
    </auth:ClientToken>
  </soap:Header>
  <soap:Body>
    <ord:GetOrder xmlns:ord="http://example.com/orders">
      <ord:OrderId>ORD-99281</ord:OrderId>
    </ord:GetOrder>
  </soap:Body>
</soap:Envelope>`
          }
        },
        {
          heading: "3.2 Service Contracts via WSDL",
          paragraphs: [
            "SOAP relies on Web Services Description Language (WSDL) documents—formal XML schemas that explicitly describe the interface, capabilities, and network location of a web service. A standard WSDL document contains four core architectural elements:"
          ],
          bullets: [
            {
              label: "<types>",
              text: "Defines the data types used in message exchanges using standard XML Schema Definition (XSD)."
            },
            {
              label: "<message>",
              text: "Defines the structural elements of individual input and output parameters."
            },
            {
              label: "<portType>",
              text: "Groups related service operations (similar to an interface in object-oriented programming) and identifies their associated input and output messages."
            },
            {
              label: "<binding>",
              text: "Specifies the concrete transport protocol (such as HTTP POST or SMTP) and message formatting rules for a given portType."
            }
          ]
        },
        {
          heading: "3.3 Enterprise WS-* Standards & ACID Transaction Support",
          paragraphs: [
            "SOAP remains widely used in financial, government, and enterprise legacy environments due to its extensive suite of composable WS-* specifications:"
          ],
          bullets: [
            {
              label: "WS-Security",
              text: "Provides message-level encryption, digital signatures, and token-based authentication, ensuring end-to-end security even when messages traverse multiple intermediate proxies."
            },
            {
              label: "WS-ReliableMessaging",
              text: "Guarantees message delivery across unstable network connections using message acknowledgment and retry mechanisms."
            },
            {
              label: "WS-Addressing",
              text: "Standardizes transport-independent routing information within the SOAP header."
            },
            {
              label: "ACID Transaction Compliance",
              text: "Built-in support for Atomicity, Consistency, Isolation, and Durability (ACID) via WS-AtomicTransaction ensures multi-step enterprise transactions either complete fully or roll back cleanly if any single step fails."
            }
          ]
        }
      ]
    },
    {
      id: "mod-4",
      number: "04",
      title: "Architectural & Operational Comparison: REST vs. SOAP",
      shortTitle: "Trade-Off Matrix & Selection",
      duration: "11 min read",
      relatedDeckId: "deck-2",
      relatedActivityId: "act-scenarios",
      summary:
        "Evaluate architectural trade-offs across efficiency, latency, contract rigidity, security models, and transactional guarantees to select the optimal integration paradigm for real-world domains.",
      outline: [
        "4.1 Comparative Trade-Off Matrix",
        "4.2 Domain-Specific Selection Frameworks"
      ],
      sections: [
        {
          heading: "4.1 Comparative Trade-Off Matrix",
          paragraphs: [
            "Selecting between REST and SOAP requires evaluating operational trade-offs across performance, security, contract rigidity, and enterprise governance:"
          ],
          table: {
            headers: ["Evaluation Criteria", "RESTful Architecture", "SOAP Protocol"],
            rows: [
              ["Architectural Style", "Resource-driven, flexible guidelines", "Function/Operation-driven, rigid protocol"],
              ["Payload Size & Efficiency", "Highly efficient; compact JSON payloads minimize network overhead", "Verbose XML envelopes increase bandwidth consumption and parsing CPU overhead"],
              ["Performance & Latency", "Fast transmission; native HTTP caching (304 Not Modified) optimizes repeat requests", "Slower processing due to XML parsing and header validation; no native caching"],
              ["Contract Rigidity", "Flexible contracts; OpenAPI provides dynamic documentation and loose coupling", "Strict contract-first model (WSDL); client breaking changes occur if schema drifts"],
              ["Transport Layer", "Tied almost exclusively to HTTP/HTTPS", "Transport agnostic (HTTP, TCP, SMTP, IBM MQ)"],
              ["Security Mechanism", "Point-to-point transport security (HTTPS/TLS) + OAuth 2.0 / JWT tokens", "Message-level security (WS-Security) with payload encryption and digital signatures"],
              ["Transaction Model", "Eventual consistency; requires custom application compensation logic", "ACID transaction compliance out of the box via WS-AtomicTransaction"],
              ["Error Handling", "Standardized HTTP status codes (200, 201, 400, 401, 404, 500)", "Standardized XML element structures inside the HTTP 200/500 response"]
            ]
          }
        },
        {
          heading: "4.2 Domain-Specific Selection Frameworks",
          paragraphs: [
            "Architects should align their integration style with concrete organizational, latency, and compliance requirements:"
          ],
          bullets: [
            {
              label: "Choose REST when",
              text: "Building public web APIs, mobile app backends, cloud-native microservices, IoT telemetry streaming, or high-throughput SaaS integrations where lightweight payloads, HTTP caching, and developer onboarding velocity are paramount."
            },
            {
              label: "Choose SOAP when",
              text: "Integrating legacy enterprise systems (e.g., core banking, healthcare EHRs, ERP systems), executing strict ACID-compliant financial transfers, requiring message-level digital signatures across untrusted proxies, or adhering to mandated WSDL contract specifications."
            }
          ],
          callout: {
            title: "Transport vs. Message Security Distinction",
            text: "HTTPS/TLS encrypts the pipe between client and next hop (point-to-point). When payloads pass through untrusted intermediaries or message queues, WS-Security protects the payload itself end-to-end."
          }
        }
      ]
    },
    {
      id: "mod-5",
      number: "05",
      title: "Modern API Documentation & OpenAPI Specification (OAS 3.2)",
      shortTitle: "OpenAPI 3.2 & Design-First",
      duration: "14 min read",
      relatedDeckId: "deck-3",
      relatedActivityId: "act-contract-lab",
      summary:
        "Compare Design-First and Code-First API workflows, dissect the normative sections of an OpenAPI 3.2 YAML contract, and establish automated CI/CD contract validation.",
      outline: [
        "5.1 Design-First vs. Code-First Methodologies",
        "5.2 Structure of an OpenAPI 3.2 Description",
        "5.3 Documentation Lifecycle & Synchronization"
      ],
      sections: [
        {
          heading: "5.1 Design-First vs. Code-First Methodologies",
          paragraphs: [
            "High-quality API documentation drives developer adoption, lowers technical support burdens, and accelerates client onboarding. Modern API engineering centers around the OpenAPI Specification (OAS), an industry-standard, language-agnostic format for describing HTTP RESTful interfaces."
          ],
          bullets: [
            {
              label: "Code-First Approach",
              text: "Developers implement the API code first, then generate documentation from code annotations or comments. While quick to start, it frequently produces specification limitations, breaking changes, and documentation drift."
            },
            {
              label: "Design-First Approach",
              text: "Developers draft the OpenAPI specification file (in YAML or JSON) before writing any code. Advocated by the OpenAPI Initiative, Design-First establishes a single source of truth, enables parallel front-end and back-end development, permits early mock server testing, and enables automated CI/CD contract validation."
            }
          ]
        },
        {
          heading: "5.2 Structure of an OpenAPI 3.2 Description",
          paragraphs: [
            "An OpenAPI 3.2 document organizes metadata, server targets, endpoint paths, reusable schemas, and security schemes into distinct normative sections:"
          ],
          codeBlock: {
            label: "YAML · OpenAPI 3.2 Contract Example",
            code: `openapi: 3.2.0
info:
  title: Enterprise Order Processing API
  version: 1.2.0
  description: High-throughput REST API for managing e-commerce order lifecycles.
servers:
  - url: https://api.example.com/v1
    description: Production Server
paths:
  /orders/{orderId}:
    get:
      summary: Retrieve Order Details
      operationId: getOrderById
      parameters:
        - name: orderId
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Order retrieved successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'
        '404':
          description: Order not found
components:
  schemas:
    Order:
      type: object
      required: [orderId, amount, status]
      properties:
        orderId:
          type: string
        amount:
          type: number
          format: double
        status:
          type: string
          enum: [pending, processing, shipped, delivered]
  securitySchemes:
    OAuth2Auth:
      type: oauth2
      flows:
        clientCredentials:
          tokenUrl: https://auth.example.com/oauth/token
          scopes:
            orders:read: Read order data`
          }
        },
        {
          heading: "5.3 Best Practices for Documentation Lifecycle & Synchronization",
          paragraphs: [
            "To maintain long-term specification accuracy across engineering teams, follow four lifecycle practices:"
          ],
          bullets: [
            {
              label: "1. Maintain a Single Source of Truth",
              text: "Store OpenAPI YAML/JSON description files in version control alongside application source code."
            },
            {
              label: "2. Automate CI/CD Contract Testing",
              text: "Integrate OpenAPI linters (e.g., Spectral) and schema validators into continuous integration pipelines to catch breaking changes before deployment."
            },
            {
              label: "3. Provide Interactive Exploration",
              text: "Deploy documentation generators like Swagger UI or Redoc to give developers runnable curl commands, interactive sandboxes, and request/response schema mockers."
            },
            {
              label: "4. Comprehensive Error Catalogs",
              text: "Explicitly document common failure scenarios (400 Validation Error, 401 Unauthorized, 429 Rate Limit Exceeded) with full JSON error payload examples."
            }
          ]
        }
      ]
    },
    {
      id: "mod-6",
      number: "06",
      title: "Strategic Recommendations & Enterprise Integration Roadmap",
      shortTitle: "Hybrid Roadmap & API Governance",
      duration: "10 min read",
      relatedDeckId: "deck-3",
      relatedActivityId: "act-scenarios",
      summary:
        "Synthesize legacy SOAP systems and cloud-native REST microservices using an API Gateway REST Façade, Design-First governance mandates, and standardized error and versioning policies.",
      outline: [
        "6.1 Hybrid Enterprise Integration Topology",
        "6.2 Three Strategic Recommendations",
        "6.3 Governance & Versioning Checklist"
      ],
      sections: [
        {
          heading: "6.1 Hybrid Enterprise Integration Topology",
          paragraphs: [
            "For modern enterprises managing a blend of legacy infrastructure and cloud-native services, a single technology choice is rarely realistic. Instead, organizations implement a structured hybrid integration roadmap:"
          ],
          diagram: [
            { style: "light", label: "Public Apps, Mobile Clients & Microservices  ↔  REST / OpenAPI 3.2 Specifications" },
            { arrow: "↕" },
            { style: "peach", label: "REST Façade / API Gateway Middleware Adapter (Protocol & Payload Translation)" },
            { arrow: "↕" },
            { style: "dark", label: "Legacy Enterprise Backends (Core Banking, ERP, EHR)  ↔  SOAP / WSDL Contracts" }
          ]
        },
        {
          heading: "6.2 Three Strategic Enterprise Recommendations",
          paragraphs: [
            "Bridge legacy transactional guarantees with modern developer velocity through three coordinated architectural pillars:"
          ],
          bullets: [
            {
              label: "1. Adopt REST Façades for Legacy SOAP Services",
              text: "Wrap existing SOAP enterprise services with lightweight RESTful API Gateways or middleware adapters. This shields mobile applications and external partners from XML complexity while preserving back-end ACID transaction guarantees."
            },
            {
              label: "2. Mandate Design-First OpenAPI Protocols",
              text: "Require all new service initiatives to publish an approved OpenAPI 3.2 specification before implementation begins, ensuring mockability and cross-team alignment."
            },
            {
              label: "3. Implement Robust API Governance",
              text: "Establish standardized error response schemas, clear versioning schemes (such as URI path versioning /v1/), and consistent rate-limiting policies across all enterprise endpoints."
            }
          ],
          callout: {
            title: "Curriculum Synthesis",
            text: "REST and SOAP are complementary tools in enterprise architecture: SOAP safeguards high-trust transactional cores, while OpenAPI-governed REST façades power agile digital ecosystems."
          }
        }
      ]
    }
  ],

  pptDecks: [
    {
      id: "deck-1",
      tag: "Deck 01",
      title: "Distributed Integration & RESTful Architecture",
      description: "Web service foundations, Fielding's 6 constraints, HTTP verb safety/idempotency, and HATEOAS.",
      slides: [
        {
          theme: "cover",
          kicker: "Module 01 – 02 · Lecture Deck",
          title: "Distributed Integration & RESTful Architecture",
          lead: "From foundational network interoperability to Roy Fielding's six architectural constraints and hypermedia-driven API design.",
          footerLeft: "Web Services & Service Integration",
          notes: "Introduce the course arc: why distributed systems depend on standardized interfaces, and why REST differs fundamentally from an RPC or messaging protocol."
        },
        {
          theme: "editorial",
          kicker: "Conceptual Foundations",
          title: "Web Services vs. General APIs",
          lead: "All web services are APIs, but not all APIs are web services.",
          columns: [
            {
              title: "General APIs",
              accent: false,
              items: [
                "Any defined software interface between components",
                "Includes local OS calls, language libraries, and SDKs",
                "May operate strictly in-memory without a network"
              ]
            },
            {
              title: "Web Services",
              accent: true,
              items: [
                "Specialized subset built for network interoperability",
                "Communicates via HTTP, HTTPS, or SMTP",
                "Exchanges structured payloads (JSON or XML) across platforms"
              ]
            }
          ],
          footerLeft: "Section 1.1 · Foundations",
          notes: "Emphasize that network transport (HTTP/HTTPS/SMTP) is what distinguishes a web service from a general local library API."
        },
        {
          theme: "split",
          kicker: "Two Methodologies",
          title: "Architectural Style vs. Messaging Protocol",
          lead: "Understanding this distinction prevents misapplying rigid protocol rules to REST—or expecting lightweight agility from SOAP.",
          columns: [
            {
              title: "REST — Architectural Style",
              accent: false,
              items: [
                "High-level design constraints and structural guidelines",
                "Resource-centric URI modeling",
                "Stateless HTTP verbs and lightweight JSON payloads",
                "Optional contracts via OpenAPI / AsyncAPI"
              ]
            },
            {
              title: "SOAP — Strict Messaging Protocol",
              accent: true,
              items: [
                "Formal W3C specification with strict XML envelopes",
                "Action/operation-oriented invocation model",
                "Mandatory WSDL XML Schema contracts",
                "Enterprise WS-* governance and ACID transactions"
              ]
            }
          ],
          footerLeft: "Section 1.2 · Paradigm Comparison",
          notes: "Highlight the paradigm contrast: resource-oriented style (REST) versus action-oriented protocol (SOAP)."
        },
        {
          theme: "editorial",
          kicker: "Roy Fielding (2000)",
          title: "The Six Guiding REST Constraints",
          lead: "Five mandatory constraints plus one optional constraint define a truly RESTful system.",
          columns: [
            {
              title: "Core Decoupling & Scale",
              accent: false,
              items: [
                "1. Uniform Interface — URIs, representations, self-descriptive messages, HATEOAS",
                "2. Client-Server Separation — UI evolves independently of storage",
                "3. Statelessness — Zero server session state; horizontal scaling"
              ]
            },
            {
              title: "Network & Extensibility",
              accent: false,
              items: [
                "4. Cacheability — Explicit Cache-Control, ETag, Last-Modified",
                "5. Layered System — Transparent gateways, proxies, load balancers",
                "6. Code on Demand (Optional) — Client-side executable scripts"
              ]
            }
          ],
          footerLeft: "Section 2.1 · Architectural Constraints",
          notes: "Walk through each constraint slowly; remind students that Code on Demand is the sole optional constraint in Fielding's dissertation."
        },
        {
          theme: "editorial",
          kicker: "HTTP Semantics",
          title: "CRUD Mapping, Safety & Idempotency",
          lead: "Evaluating HTTP verbs by whether they mutate state and whether repeating them is safe.",
          columns: [
            {
              title: "Safe & Idempotent Methods",
              accent: false,
              items: [
                "Safety: Produces zero server side effects (GET, HEAD, OPTIONS)",
                "GET /v1/users/12345 — Safe & Idempotent",
                "PUT /v1/users/12345 — Mutates state, Idempotent",
                "DELETE /v1/users/12345 — Mutates state, Idempotent"
              ]
            },
            {
              title: "Non-Idempotent Creation",
              accent: true,
              items: [
                "POST /v1/users — Non-idempotent",
                "Executing the same POST 3 times creates 3 distinct resources",
                "Critical for retry logic across unreliable networks"
              ]
            }
          ],
          footerLeft: "Section 2.2 · HTTP Methods",
          notes: "Ask students why network retries on POST require idempotency keys or careful handling, whereas PUT and DELETE retries preserve end state."
        },
        {
          theme: "editorial",
          kicker: "Resource Modeling",
          title: "Resource-Centric URIs & HATEOAS",
          lead: "Use plural lowercase nouns in URIs and embed hypermedia links for allowable state transitions.",
          bullets: [
            "Prefer POST /users over RPC-style GET /adduser?name=Alice",
            "Use hyphenated multi-word path segments and hierarchical nesting",
            "HATEOAS embeds dynamic _links inside JSON responses"
          ],
          code: `{
  "id": 12345,
  "name": "Alice Smith",
  "status": "active",
  "_links": {
    "self": { "href": "/v1/users/12345" },
    "orders": { "href": "/v1/users/12345/orders" },
    "deactivate": { "href": "/v1/users/12345/deactivate", "method": "POST" }
  }
}`,
          footerLeft: "Section 2.3 · URI Design & HATEOAS",
          notes: "Point out how HATEOAS decouples clients from hardcoding state-transition URLs."
        },
        {
          theme: "cover",
          kicker: "Deck 01 Summary",
          title: "REST Harnesses HTTP as an Application Protocol",
          lead: "When designed around resources, statelessness, caching headers, and idempotent verbs, REST delivers unmatched web scalability.",
          footerLeft: "Next: Deck 02 — SOAP, WSDL & Enterprise WS-*",
          notes: "Wrap up Deck 1 and transition students to either the URI Lab Activity or Deck 2 on SOAP."
        }
      ]
    },
    {
      id: "deck-2",
      tag: "Deck 02",
      title: "SOAP, WSDL & Enterprise WS-* Standards",
      description: "XML envelope anatomy, WSDL 4-part service contracts, ACID compliance, and the REST vs. SOAP matrix.",
      slides: [
        {
          theme: "cover",
          kicker: "Module 03 – 04 · Lecture Deck",
          title: "SOAP, WSDL & Enterprise WS-* Standards",
          lead: "Structured XML messaging, formal contract-first WSDL schemas, end-to-end security, and enterprise trade-off decisions.",
          footerLeft: "Web Services & Service Integration",
          notes: "Set the stage for why enterprise banking, healthcare, and government systems still depend on SOAP."
        },
        {
          theme: "editorial",
          kicker: "XML Messaging",
          title: "SOAP XML Envelope Architecture",
          lead: "Every SOAP message is a well-formed XML document structured into four defined layers.",
          columns: [
            {
              title: "Mandatory & Optional Layers",
              accent: false,
              items: [
                "1. Envelope — Root wrapper defining XML namespaces",
                "2. Header (Optional) — Security tokens, routing, transaction metadata",
                "3. Body — Actual request parameters or response payload",
                "4. Fault (Optional) — Standardized error codes inside Body"
              ]
            },
            {
              title: "Sample Envelope",
              accent: false,
              code: `<soap:Envelope>
  <soap:Header>
    <ClientId>enterprise_client</ClientId>
    <Token>encrypted_token_value</Token>
  </soap:Header>
  <soap:Body>
    <OrderId>ORD-99281</OrderId>
  </soap:Body>
</soap:Envelope>`
            }
          ],
          footerLeft: "Section 3.1 · Envelope Layers",
          notes: "Remind students that intermediate proxy nodes can inspect the Header without altering the Body."
        },
        {
          theme: "split",
          kicker: "Formal Service Contracts",
          title: "WSDL: Four Core Architectural Elements",
          lead: "Web Services Description Language (WSDL) explicitly specifies interface, data types, and transport binding.",
          columns: [
            {
              title: "Data & Message Structure",
              accent: false,
              items: [
                "<types> — Defines data types using XML Schema Definition (XSD)",
                "<message> — Defines structural input and output parameters"
              ]
            },
            {
              title: "Operations & Concrete Protocol",
              accent: true,
              items: [
                "<portType> — Groups related operations (like an OOP interface)",
                "<binding> — Specifies transport protocol (HTTP POST, SMTP) and formatting"
              ]
            }
          ],
          footerLeft: "Section 3.2 · WSDL Anatomy",
          notes: "Draw the parallel between <portType> and an interface in Java/C#, and <binding> as the wire protocol adapter."
        },
        {
          theme: "editorial",
          kicker: "Enterprise Governance",
          title: "Composable WS-* Standards & ACID Compliance",
          lead: "Where enterprise reliability and multi-hop security outweigh payload verbosity.",
          bullets: [
            "WS-Security — Message-level encryption, XML digital signatures, and token auth across untrusted proxies",
            "WS-ReliableMessaging — Guaranteed delivery over unstable networks via acknowledgments & retries",
            "WS-Addressing — Transport-independent routing headers inside SOAP envelopes",
            "ACID Transactions — WS-AtomicTransaction guarantees full completion or clean rollback across multi-step workflows"
          ],
          footerLeft: "Section 3.3 · WS-* Specifications",
          notes: "Contrast eventual consistency in typical REST microservices with out-of-the-box ACID coordination in WS-AtomicTransaction."
        },
        {
          theme: "editorial",
          kicker: "Decision Matrix",
          title: "Architectural Trade-Offs: REST vs. SOAP",
          lead: "Evaluating payload efficiency, caching, transport, security, and error handling side by side.",
          columns: [
            {
              title: "Choose REST When…",
              accent: false,
              items: [
                "Public web APIs & mobile backends",
                "Cloud-native microservices & IoT telemetry",
                "Compact JSON payloads & HTTP caching (304) matter",
                "Rapid developer onboarding is a priority"
              ]
            },
            {
              title: "Choose SOAP When…",
              accent: true,
              items: [
                "Core banking, healthcare EHRs & legacy ERPs",
                "Strict ACID-compliant multi-step transfers",
                "Message-level signatures across untrusted proxies",
                "Protocol-agnostic transport (SMTP, TCP, IBM MQ)"
              ]
            }
          ],
          footerLeft: "Section 4.1 – 4.2 · Trade-Off Matrix",
          notes: "Emphasize that neither is universally superior; context and non-functional requirements dictate the right tool."
        },
        {
          theme: "cover",
          kicker: "Deck 02 Summary",
          title: "Contract-Rigidity & Transactional Integrity",
          lead: "SOAP trades JSON brevity for formal WSDL contracts, transport independence, and enterprise ACID guarantees.",
          footerLeft: "Next: Deck 03 — OpenAPI 3.2 & Hybrid Roadmaps",
          notes: "Transition to Deck 3 to see how modern REST engineering adopts contract-first discipline via OpenAPI 3.2."
        }
      ]
    },
    {
      id: "deck-3",
      tag: "Deck 03",
      title: "Contract-First Engineering with OpenAPI 3.2",
      description: "Design-First vs. Code-First workflows, OpenAPI 3.2 YAML structure, CI/CD linters, and enterprise REST Façades.",
      slides: [
        {
          theme: "cover",
          kicker: "Module 05 – 06 · Lecture Deck",
          title: "Contract-First Engineering & Enterprise Roadmaps",
          lead: "Using OpenAPI 3.2 specifications, automated CI/CD contract testing, and REST Façades to unify modern and legacy services.",
          footerLeft: "Web Services & Service Integration",
          notes: "Connect WSDL's contract-first strength to modern REST engineering through OpenAPI 3.2."
        },
        {
          theme: "split",
          kicker: "Engineering Workflows",
          title: "Code-First vs. Design-First Methodologies",
          lead: "The OpenAPI Initiative advocates Design-First as a single source of truth.",
          columns: [
            {
              title: "Code-First Approach",
              accent: false,
              items: [
                "Implement API code first, generate docs from annotations",
                "Fast initial start for small prototypes",
                "High risk of specification limits, breaking changes & doc drift"
              ]
            },
            {
              title: "Design-First Approach",
              accent: true,
              items: [
                "Draft OpenAPI YAML/JSON contract before coding",
                "Enables parallel front-end & back-end work",
                "Supports early mock servers & CI/CD contract checks"
              ]
            }
          ],
          footerLeft: "Section 5.1 · API Workflows",
          notes: "Ask students how Design-First unlocks parallel front-end and back-end delivery via mock servers."
        },
        {
          theme: "editorial",
          kicker: "Normative Specification",
          title: "Anatomy of an OpenAPI 3.2 Document",
          lead: "Structured sections define metadata, servers, paths, reusable schemas, and OAuth2 security.",
          code: `openapi: 3.2.0
info:
  title: Enterprise Order Processing API
  version: 1.2.0
servers:
  - url: https://api.example.com/v1
paths:
  /orders/{orderId}:
    get:
      operationId: getOrderById
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'`,
          footerLeft: "Section 5.2 · OAS 3.2 Structure",
          notes: "Highlight $ref pointers to #/components/schemas/Order and why operationId helps code/SDK generators."
        },
        {
          theme: "editorial",
          kicker: "Lifecycle & Synchronization",
          title: "Four Documentation Lifecycle Best Practices",
          lead: "Keeping contracts accurate and synchronized throughout continuous delivery.",
          columns: [
            {
              title: "Version Control & Automation",
              accent: false,
              items: [
                "1. Single Source of Truth — Store YAML/JSON in Git alongside code",
                "2. CI/CD Contract Testing — Run linters (e.g., Spectral) & schema validators"
              ]
            },
            {
              title: "Developer Experience & Errors",
              accent: false,
              items: [
                "3. Interactive Exploration — Swagger UI or Redoc sandboxes & curl examples",
                "4. Comprehensive Error Catalogs — Document 400, 401, 429 JSON payloads"
              ]
            }
          ],
          footerLeft: "Section 5.3 · Lifecycle Practices",
          notes: "Point out that Spectral catches breaking or inconsistent conventions automatically on pull requests."
        },
        {
          theme: "editorial",
          kicker: "Hybrid Architecture",
          title: "Strategic Enterprise Integration Roadmap",
          lead: "Bridge legacy transactional cores with cloud-native apps using a REST Façade.",
          columns: [
            {
              title: "1. Adopt REST Façades",
              accent: true,
              items: [
                "Wrap legacy SOAP/WSDL services behind lightweight REST API Gateways",
                "Shields mobile & external partners from XML complexity",
                "Preserves back-end ACID transaction guarantees"
              ]
            },
            {
              title: "2 & 3. Mandate & Govern",
              accent: false,
              items: [
                "Mandate approved OpenAPI 3.2 specs before coding new services",
                "Standardize error schemas, URI versioning (/v1/), and rate limiting"
              ]
            }
          ],
          footerLeft: "Section 6 · Enterprise Roadmap",
          notes: "Walk through how an API Gateway adapter translates lightweight REST JSON calls into SOAP envelopes for legacy backends."
        },
        {
          theme: "cover",
          kicker: "Course Wrap-Up",
          title: "Ready for Applied Architecture Practice",
          lead: "Test your mastery in the Activities workspace: Knowledge Quiz, REST URI Lab, Architecture Scenarios, and Contract Inspector.",
          footerLeft: "Meridian Learning Studio · ENG-402",
          notes: "Encourage students to switch to the Activities tab to apply these concepts."
        }
      ]
    }
  ],

  activities: {
    quiz: [
      {
        id: "q1",
        question: "Which statement accurately captures the relationship between APIs and Web Services?",
        options: [
          "All APIs are web services, because every software library uses HTTP.",
          "All web services are APIs, but not all APIs are web services—web services specifically use network protocols like HTTP, HTTPS, or SMTP.",
          "Web services only support XML, whereas APIs only support JSON.",
          "Web services replace HTTP with TCP sockets exclusively."
        ],
        correctIndex: 1,
        explanation: "Web services are a specialized subset of APIs designed for web-based interoperability over network protocols such as HTTP, HTTPS, or SMTP."
      },
      {
        id: "q2",
        question: "In Roy Fielding's REST dissertation, which of the six guiding architectural constraints is OPTIONAL?",
        options: [
          "Statelessness",
          "Uniform Interface",
          "Layered System",
          "Code on Demand"
        ],
        correctIndex: 3,
        explanation: "Uniform Interface, Client-Server Separation, Statelessness, Cacheability, and Layered System are mandatory; Code on Demand (e.g., downloading client-side JavaScript) is optional."
      },
      {
        id: "q3",
        question: "Which combination correctly describes the HTTP method DELETE in a RESTful API?",
        options: [
          "Safe and Idempotent",
          "Unsafe and Non-idempotent",
          "Unsafe (mutates server state) and Idempotent",
          "Safe and Non-idempotent"
        ],
        correctIndex: 2,
        explanation: "DELETE modifies server state (so it is not safe), but executing DELETE on the same resource multiple times sequentially produces the same final server state (so it is idempotent)."
      },
      {
        id: "q4",
        question: "Which element inside a SOAP XML message is OPTIONAL and carries routing metadata, security tokens, or transaction contexts for intermediate nodes?",
        options: [
          "<soap:Envelope>",
          "<soap:Header>",
          "<soap:Body>",
          "<wsdl:portType>"
        ],
        correctIndex: 1,
        explanation: "<soap:Envelope> and <soap:Body> are mandatory; <soap:Header> is optional and holds metadata such as WS-Security tokens and WS-Addressing headers."
      },
      {
        id: "q5",
        question: "Which WSDL architectural element groups related service operations (similar to an interface in object-oriented programming)?",
        options: [
          "<types>",
          "<message>",
          "<portType>",
          "<binding>"
        ],
        correctIndex: 2,
        explanation: "<portType> groups related operations and links their input/output <message> definitions; <binding> maps that portType to a concrete transport protocol."
      },
      {
        id: "q6",
        question: "Why does the OpenAPI Initiative advocate a Design-First workflow over Code-First?",
        options: [
          "It eliminates the need for version control systems.",
          "It establishes a single source of truth before coding, enabling parallel front-end/back-end work, early mock servers, and CI/CD contract validation.",
          "It automatically converts REST JSON responses into SOAP XML envelopes.",
          "It disables HTTP caching to guarantee fresh data."
        ],
        correctIndex: 1,
        explanation: "Drafting the OpenAPI YAML/JSON contract before writing implementation code prevents documentation drift, supports mock server testing, and enables automated linting/validation."
      }
    ],

    uriLab: [
      {
        id: "lab-1",
        badEndpoint: "GET /adduser?name=Alice",
        prompt: "Refactor this RPC-style user creation endpoint into a RESTful resource-centric request.",
        expectedMethod: "POST",
        expectedUri: "/v1/users",
        expectedIdempotent: "non-idempotent",
        rationale: "Creating a new user uses POST on the plural noun collection (/v1/users). Because each call creates a distinct resource, POST is non-idempotent."
      },
      {
        id: "lab-2",
        badEndpoint: "POST /deleteOrder/42",
        prompt: "Refactor this order deletion endpoint to follow RESTful HTTP verb semantics.",
        expectedMethod: "DELETE",
        expectedUri: "/v1/orders/42",
        expectedIdempotent: "idempotent",
        rationale: "Deleting a specific order uses DELETE on /v1/orders/42. Repeating the DELETE produces the same resulting server state, making it idempotent."
      },
      {
        id: "lab-3",
        badEndpoint: "GET /getUserOrders?userId=12345",
        prompt: "Refactor this nested resource retrieval endpoint using hierarchical noun-based URIs.",
        expectedMethod: "GET",
        expectedUri: "/v1/users/12345/orders",
        expectedIdempotent: "idempotent",
        rationale: "Retrieving a user's orders maps cleanly to GET /v1/users/12345/orders, which is both safe and idempotent."
      },
      {
        id: "lab-4",
        badEndpoint: "POST /updateProductDetails/88",
        prompt: "Refactor this full resource replacement endpoint into an idempotent RESTful call.",
        expectedMethod: "PUT",
        expectedUri: "/v1/products/88",
        expectedIdempotent: "idempotent",
        rationale: "Full replacement of an identified resource uses PUT /v1/products/88, which is idempotent because repeated identical replacements yield the same state."
      }
    ],

    scenarios: [
      {
        id: "sc-1",
        title: "Core Banking Inter-Bank Wire Settlement",
        context: "A financial clearinghouse executes multi-step debit/credit transfers across legacy core banking mainframes. Messages traverse two untrusted partner proxies and must either commit atomically or roll back completely.",
        options: ["RESTful JSON API", "SOAP / WSDL Protocol", "Hybrid REST Façade over SOAP"],
        recommendedIndex: 1,
        rationale: "SOAP / WSDL is ideal here: WS-AtomicTransaction provides out-of-the-box ACID rollback guarantees, and WS-Security enforces message-level encryption and digital signatures across untrusted intermediate proxies."
      },
      {
        id: "sc-2",
        title: "High-Throughput Mobile E-Commerce Catalog",
        context: "A consumer mobile app serves millions of product catalog reads per minute. Bandwidth efficiency, aggressive CDN/HTTP caching (304 Not Modified), and fast developer onboarding are top priorities.",
        options: ["RESTful JSON API", "SOAP / WSDL Protocol", "Hybrid REST Façade over SOAP"],
        recommendedIndex: 0,
        rationale: "RESTful JSON API is the clear fit: compact JSON payloads minimize mobile bandwidth, native HTTP Cache-Control and ETag headers dramatically cut origin load, and OpenAPI 3.2 accelerates client onboarding."
      },
      {
        id: "sc-3",
        title: "Modern Patient Portal Integrated with Legacy Hospital EHR",
        context: "A healthcare startup is launching a React web & mobile patient portal that must read/submit records from a 15-year-old hospital EHR system exposed strictly via WSDL/SOAP contracts.",
        options: ["RESTful JSON API", "SOAP / WSDL Protocol", "Hybrid REST Façade over SOAP"],
        recommendedIndex: 2,
        rationale: "A Hybrid REST Façade over SOAP via an API Gateway shields the modern mobile/web clients from verbose XML envelopes while preserving the hospital EHR's strict back-end WSDL contracts and transactional guarantees."
      }
    ],

    contractInspectors: [
      {
        id: "ci-1",
        prompt: "SOAP Envelope Layer: Which element holds standardized error codes and fault strings inside the Body when processing fails?",
        options: ["<soap:Header>", "<soap:Fault>", "<soap:Envelope>", "<wsdl:binding>"],
        correctIndex: 1,
        explanation: "<soap:Fault> is an optional specialized structure placed inside <soap:Body> to return standardized error codes, sub-codes, and fault strings."
      },
      {
        id: "ci-2",
        prompt: "WSDL Contract Element: Which element defines data types using XML Schema Definition (XSD)?",
        options: ["<types>", "<message>", "<portType>", "<binding>"],
        correctIndex: 0,
        explanation: "<types> uses XSD to formally declare every data type exchanged in the service's messages."
      },
      {
        id: "ci-3",
        prompt: "OpenAPI 3.2 Structure: In `schema: $ref: '#/components/schemas/Order'`, where is the reusable Order data model defined?",
        options: ["servers[0]", "paths./orders/{orderId}.parameters", "components.schemas.Order", "securitySchemes.OAuth2Auth"],
        correctIndex: 2,
        explanation: "The JSON Reference '#/components/schemas/Order' resolves directly to the Order object schema under components.schemas."
      },
      {
        id: "ci-4",
        prompt: "CI/CD Governance: Which tool category enforces OpenAPI 3.2 style rules and catches breaking schema changes during CI pipelines?",
        options: ["SOAP Header Routers", "OpenAPI Linters (e.g., Spectral) & Schema Validators", "Manual Email Reviews", "Code-First Comment Scrapers"],
        correctIndex: 1,
        explanation: "Integrating OpenAPI linters such as Spectral and automated schema validators into CI/CD catches breaking contract changes before deployment."
      }
    ]
  }
};
