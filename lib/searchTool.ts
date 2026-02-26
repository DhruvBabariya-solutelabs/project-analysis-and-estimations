export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export async function searchWeb(query: string): Promise<SearchResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    return generateFallbackResults(query);
  }

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: "advanced",
        max_results: 5,
      }),
    });

    if (!response.ok) {
      console.warn("Tavily search failed, using fallback results");
      return generateFallbackResults(query);
    }

    const data = await response.json();
    return (data.results || []).map(
      (r: { title: string; url: string; content: string }) => ({
        title: r.title,
        url: r.url,
        snippet: r.content,
      })
    );
  } catch (error) {
    console.warn("Search error:", error);
    return generateFallbackResults(query);
  }
}

function generateFallbackResults(query: string): SearchResult[] {
  const lowerQuery = query.toLowerCase();
  const results: SearchResult[] = [];

  if (
    lowerQuery.includes("microservice") ||
    lowerQuery.includes("architecture")
  ) {
    results.push(
      {
        title: "Microservices Architecture Pattern",
        url: "https://microservices.io/patterns/microservices.html",
        snippet:
          "Microservices architecture structures an application as a collection of loosely coupled, independently deployable services. Each service runs in its own process, communicates via lightweight protocols (usually HTTP/REST or messaging), and focuses on a specific business capability.",
      },
      {
        title: "Clean Architecture by Robert C. Martin",
        url: "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html",
        snippet:
          "Clean Architecture separates concerns into concentric layers: Entities (business rules), Use Cases (application logic), Interface Adapters (controllers, presenters), and Frameworks & Drivers (UI, DB). Dependencies point inward, making the system testable and independent of frameworks.",
      },
      {
        title: "Monolithic vs Microservices Architecture",
        url: "https://www.atlassian.com/microservices/microservices-architecture",
        snippet:
          "Monolithic architectures are simpler to develop and deploy initially but become difficult to scale and maintain. Microservices offer independent scaling and deployment but add complexity in service communication, data consistency, and operational overhead.",
      }
    );
  }

  if (lowerQuery.includes("web") || lowerQuery.includes("frontend")) {
    results.push(
      {
        title: "Modern Web Application Architecture",
        url: "https://developer.mozilla.org/en-US/docs/Learn/Server-side/First_steps/Client-Server_overview",
        snippet:
          "Modern web applications typically follow a client-server architecture with SPAs or SSR frameworks on the frontend, RESTful or GraphQL APIs as middleware, and relational or NoSQL databases for persistence. CDNs, caching layers, and load balancers handle scaling.",
      },
      {
        title: "Jamstack Architecture",
        url: "https://jamstack.org/",
        snippet:
          "Jamstack decouples the frontend from the backend, pre-rendering pages at build time and enhancing with JavaScript and APIs. Benefits include better performance, higher security, lower cost of scaling, and improved developer experience.",
      }
    );
  }

  if (lowerQuery.includes("mobile") || lowerQuery.includes("app")) {
    results.push(
      {
        title: "Mobile App Architecture Best Practices",
        url: "https://developer.android.com/topic/architecture",
        snippet:
          "Recommended mobile architectures include MVVM (Model-View-ViewModel), MVI (Model-View-Intent), and Clean Architecture. Key principles: separation of concerns, driving UI from data models, single source of truth, and unidirectional data flow.",
      },
      {
        title: "Cross-Platform Mobile Development",
        url: "https://reactnative.dev/docs/getting-started",
        snippet:
          "Cross-platform frameworks like React Native and Flutter enable code sharing across iOS and Android. Considerations include native module bridging, platform-specific UI adaptation, performance optimization, and offline-first data strategies.",
      }
    );
  }

  if (lowerQuery.includes("api") || lowerQuery.includes("backend")) {
    results.push(
      {
        title: "RESTful API Design Best Practices",
        url: "https://restfulapi.net/",
        snippet:
          "REST APIs should follow resource-oriented design, use proper HTTP methods (GET, POST, PUT, DELETE), implement pagination, filtering, and versioning. HATEOAS, proper error handling, and rate limiting are important for production APIs.",
      },
      {
        title: "Event-Driven Architecture",
        url: "https://aws.amazon.com/event-driven-architecture/",
        snippet:
          "Event-driven architecture uses events to trigger and communicate between decoupled services. Patterns include event sourcing, CQRS (Command Query Responsibility Segregation), and saga patterns for distributed transactions.",
      }
    );
  }

  if (results.length === 0) {
    results.push(
      {
        title: "Software Architecture Patterns",
        url: "https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/",
        snippet:
          "Common architecture patterns include layered (n-tier), event-driven, microkernel, microservices, and space-based architectures. Selection depends on project size, team expertise, scalability needs, and deployment constraints.",
      },
      {
        title: "System Design Fundamentals",
        url: "https://github.com/donnemartin/system-design-primer",
        snippet:
          "Key system design concepts include load balancing, caching, database sharding, CDNs, message queues, and service discovery. Design should consider CAP theorem trade-offs and choose consistency models appropriate for the use case.",
      }
    );
  }

  return results;
}
