import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbDir = path.join(__dirname, "mock-api");
const dbFile = path.join(dbDir, "db.json");

const app = express();
app.use(cors());
app.use(express.json());

// Types
interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: string;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  date: string;
  dueDate: string;
  status: "Draft" | "Sent" | "Paid" | "Overdue";
  items: InvoiceItem[];
  payments: PaymentRecord[];
  notes: string;
}

// Constants for Sample Data
const FIRST_NAMES = [
  "Hans",
  "Stefan",
  "Klaus",
  "Petra",
  "Sabine",
  "Michael",
  "Thomas",
  "Andreas",
  "Helmut",
  "Gisela",
];
const LAST_NAMES = [
  "Müller",
  "Schmidt",
  "Schneider",
  "Fischer",
  "Weber",
  "Meyer",
  "Wagner",
  "Becker",
  "Schulz",
  "Hoffmann",
];
const CITIES = [
  "Berlin",
  "München",
  "Hamburg",
  "Köln",
  "Frankfurt",
  "Stuttgart",
  "Düsseldorf",
  "Leipzig",
  "Dortmund",
  "Essen",
];
const STREETS = [
  "Hauptstraße",
  "Schillerstraße",
  "Goethestraße",
  "Bahnhofstraße",
  "Gartenstraße",
  "Birkenweg",
  "Lindenallee",
];
const DEFAULT_NOTES =
  "Zahlbar innerhalb von 14 Tagen ohne Abzug. Vielen Dank für Ihren Auftrag!";

const generateGermanSamples = (): Invoice[] => {
  const samples: Invoice[] = [];

  for (let i = 1; i <= 35; i++) {
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[i % LAST_NAMES.length];
    const city = CITIES[i % CITIES.length];
    const street = STREETS[i % STREETS.length];

    const statuses: Invoice["status"][] = ["Paid", "Sent", "Overdue", "Draft"];
    const status = statuses[i % statuses.length];

    samples.push({
      id: uuidv4(),
      invoiceNumber: `RE-2024-${i.toString().padStart(4, "0")}`,
      clientName: `${firstName} ${lastName} GmbH`,
      clientEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.de`,
      clientAddress: `${street} ${i}\n${10000 + i} ${city}\nDeutschland`,
      date: `2024-04-${((i % 28) + 1).toString().padStart(2, "0")}`,
      dueDate: `2024-05-${((i % 28) + 1).toString().padStart(2, "0")}`,
      status,
      items: [
        {
          id: uuidv4(),
          description: "Consulting Services",
          quantity: 5 + (i % 10),
          rate: 85 + i * 2,
        },
        {
          id: uuidv4(),
          description: "Software Maintenance",
          quantity: 1,
          rate: 450,
        },
      ],
      payments:
        status === "Paid"
          ? [
              {
                id: uuidv4(),
                date: "2024-05-02",
                amount: (5 + (i % 10)) * (85 + i * 2) + 450,
                method: "SEPA Überweisung",
              },
            ]
          : [],
      notes: DEFAULT_NOTES,
    });
  }

  return samples;
};

const defaultDatabase = {
  invoices: generateGermanSamples(),
};

const readDatabase = async (): Promise<Invoice[]> => {
  try {
    const fileContents = await fs.readFile(dbFile, "utf-8");
    const parsed = JSON.parse(fileContents);
    return Array.isArray(parsed.invoices) ? parsed.invoices : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      await fs.mkdir(dbDir, { recursive: true });
      await fs.writeFile(
        dbFile,
        JSON.stringify(defaultDatabase, null, 2),
        "utf-8",
      );
      return defaultDatabase.invoices;
    }
    console.error("Could not read database file:", error);
    return defaultDatabase.invoices;
  }
};

const writeDatabase = async (data: Invoice[]) => {
  try {
    await fs.writeFile(
      dbFile,
      JSON.stringify({ invoices: data }, null, 2),
      "utf-8",
    );
  } catch (error) {
    console.error("Could not write database file:", error);
  }
};

let invoices: Invoice[] = [];

const init = async () => {
  invoices = await readDatabase();

  app.get("/api/invoices", (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = ((req.query.search as string) || "").toLowerCase();
    const status = (req.query.status as string) || "";

    let filtered = [...invoices];

    if (search) {
      filtered = filtered.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(search) ||
          i.clientName.toLowerCase().includes(search) ||
          i.clientEmail.toLowerCase().includes(search),
      );
    }

    if (status) {
      filtered = filtered.filter((i) => i.status === status);
    }

    filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginated = filtered.slice(startIndex, endIndex);

    res.json({
      data: paginated,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  });

  app.get("/api/stats", (req, res) => {
    const totalPaid = invoices.reduce(
      (acc, i) => acc + i.payments.reduce((sum, p) => sum + p.amount, 0),
      0,
    );
    const totalReceivable = invoices
      .filter((i) => i.status !== "Paid" && i.status !== "Draft")
      .reduce(
        (acc, i) =>
          acc +
          i.items.reduce((sum, item) => sum + item.quantity * item.rate, 0),
        0,
      );

    const paidCount = invoices.filter((i) => i.status === "Paid").length;
    const overdueCount = invoices.filter((i) => i.status === "Overdue").length;

    res.json({
      totalPaid,
      totalReceivable,
      paidCount,
      overdueCount,
      totalInvoices: invoices.length,
    });
  });

  app.get("/api/invoices/:id", (req, res) => {
    const invoice = invoices.find((i) => i.id === req.params.id);
    if (!invoice) return res.status(404).json({ error: "Not found" });
    res.json(invoice);
  });

  app.post("/api/invoices", async (req, res) => {
    const newInvoice = { ...req.body, id: uuidv4() };
    invoices.unshift(newInvoice);
    await writeDatabase(invoices);
    res.status(201).json(newInvoice);
  });

  app.put("/api/invoices/:id", async (req, res) => {
    const index = invoices.findIndex((i) => i.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    invoices[index] = { ...req.body, id: req.params.id };
    await writeDatabase(invoices);
    res.json(invoices[index]);
  });

  app.delete("/api/invoices/:id", async (req, res) => {
    invoices = invoices.filter((i) => i.id !== req.params.id);
    await writeDatabase(invoices);
    res.status(204).send();
  });

  const distPath = path.join(__dirname, "dist");
  app.use(express.static(distPath));

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });

  const PORT = parseInt(process.env.PORT || "3001", 10);
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

init();
