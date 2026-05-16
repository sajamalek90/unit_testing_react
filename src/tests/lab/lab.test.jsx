import { render, screen } from "@testing-library/react";
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import userEvent from "@testing-library/user-event";
import Status from "./Status"; 
import Heroes from "./Heroes";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw"; 

describe("Status component", () => {
    it('should render "🔴 Offline" and the toggle button on initial render', () => {
        render(<Status />);
        const p = screen.getByRole('paragraph'); 
        expect(p).toHaveTextContent('🔴 Offline');
    });
    
    it('should switch to "🟢 Online" when button is clicked once', async() => {
        render(<Status />);
        const btn = screen.getByRole('button');
        await userEvent.click(btn);

        const p = screen.getByRole('paragraph');
        expect(p).toHaveTextContent('🟢 Online');
    });
    
    it('should switch back to "🔴 Offline" when button is clicked twice', async() => {
        render(<Status />);
        const btn = screen.getByRole('button');

        await userEvent.click(btn);
        await userEvent.click(btn);

        const p = screen.getByRole('paragraph');
        expect(p).toHaveTextContent('🔴 Offline');
    });
});

describe("HeroesFromAPI component", () => {
    beforeAll(() => server.listen());
    afterAll(() => server.close());
    afterEach(() => server.resetHandlers());

    it('should display "No heroes available" when API returns an empty list', async() => {
        server.use(
            http.get('http://localhost:3000/heroes', () => {
                return HttpResponse.json([]);
            })
        );
        
        render(<Heroes />);

        const message = await screen.findByText(/No heroes available/i);
        expect(message).toBeInTheDocument();

        const list = screen.queryByRole('list');
        expect(list).not.toBeInTheDocument();
    });

    it("should render a list of heroes after successful API fetch", async() => {
        server.use(
            http.get('http://localhost:3000/heroes', () => {
                return HttpResponse.json([
                    { id: 1, name: 'Superman', strength: 10 },
                    { id: 2, name: 'Batman', strength: 5 }
                ]);
            })
        );

        render(<Heroes />);

        const list = await screen.findByRole('list');
        expect(list).toBeInTheDocument();

        const items = await screen.findAllByRole('listitem');
        expect(items.length).toBe(2); 
    });

    it("BONUS: should display an error message when API request fails with status 500", async() => {
        server.use(
            http.get('http://localhost:3000/heroes', () => {
                return new HttpResponse(null, { status: 500 });
            })
        );

        render(<Heroes />);
        const errorMsg = await screen.findByRole('heading');
        expect(errorMsg).toHaveTextContent(/Failed to fetch heroes/i);
    });
});