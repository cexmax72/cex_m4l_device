// cex.dragfile - starts a Windows drag & drop of files from a Max patch (Windows only)
// To be called while the left mouse button is down, for example from the ondrag of a v8ui:
//   drag <path> [<path> ...]   the files follow the mouse until the button is released
//   temp <name>                makes the folder <name> inside the temporary folder of Windows and reports it
// Outlet: temp <folder/>  |  drop 1 (the files were accepted) / 0 (cancelled)
//
// The drag runs in its own thread: the loop of DoDragDrop would otherwise stop the main thread of Live, and with it
// the scripts of the devices. AttachThreadInput lets that thread see the mouse button already held.

#include "ext.h"
#include "ext_obex.h"

#ifdef WIN_VERSION
#define COBJMACROS
#include <windows.h>
#include <shlobj.h>
#include <shobjidl.h>
#include <process.h>
#endif

#define MAXFILES 32

typedef struct _dragfile {
	t_object ob;
	void *out;
	void *qelem;
	volatile long busy;
	volatile long result;
} t_dragfile;

static t_class *s_class = NULL;

#ifdef WIN_VERSION
typedef struct _job {
	t_dragfile *x;
	DWORD ui;                         // thread of the mouse click
	long n;
	wchar_t path[MAXFILES][MAX_PATH];
} t_job;

static unsigned __stdcall dragfile_thread(void *p)
{
	t_job *j = (t_job *)p;
	DWORD effect = DROPEFFECT_NONE;
	HRESULT hr = OleInitialize(NULL);
	if (SUCCEEDED(hr)) {
		PIDLIST_ABSOLUTE ids[MAXFILES];
		long i, n = 0;
		IShellItemArray *items = NULL;
		IDataObject *data = NULL;
		MSG msg;
		PeekMessage(&msg, NULL, 0, 0, PM_NOREMOVE);       // gives this thread a message queue
		for (i = 0; i < j->n; i++)
			if (SUCCEEDED(SHParseDisplayName(j->path[i], NULL, &ids[n], 0, NULL))) n++;
		if (n && SUCCEEDED(SHCreateShellItemArrayFromIDLists((UINT)n, (PCIDLIST_ABSOLUTE_ARRAY)ids, &items))) {
			if (SUCCEEDED(IShellItemArray_BindToHandler(items, NULL, &BHID_DataObject, &IID_IDataObject, (void **)&data))) {
				BOOL at = AttachThreadInput(GetCurrentThreadId(), j->ui, TRUE);
				hr = SHDoDragDrop(NULL, data, NULL, DROPEFFECT_COPY, &effect);
				if (at) AttachThreadInput(GetCurrentThreadId(), j->ui, FALSE);
				if (hr != DRAGDROP_S_DROP) effect = DROPEFFECT_NONE;
				data->lpVtbl->Release(data);
			}
			IShellItemArray_Release(items);
		}
		for (i = 0; i < n; i++) CoTaskMemFree(ids[i]);
		OleUninitialize();
	}
	j->x->result = effect != DROPEFFECT_NONE;
	qelem_set(j->x->qelem);
	InterlockedExchange(&j->x->busy, 0);
	free(j);
	return 0;
}

static void topath(const char *s, wchar_t *w)
{
	wchar_t *c;
	w[0] = 0;
	MultiByteToWideChar(CP_UTF8, 0, s, -1, w, MAX_PATH);
	w[MAX_PATH - 1] = 0;
	for (c = w; *c; c++) if (*c == L'/') *c = L'\\';
}
#endif

void dragfile_drag(t_dragfile *x, t_symbol *s, long argc, t_atom *argv)
{
#ifdef WIN_VERSION
	t_job *j;
	long i;
	uintptr_t th;
	int button = GetSystemMetrics(SM_SWAPBUTTON) ? VK_RBUTTON : VK_LBUTTON;
	if (!(GetAsyncKeyState(button) & 0x8000)) return;      // nothing to drag without the button
	if (InterlockedCompareExchange(&x->busy, 1, 0)) return;
	j = (t_job *)calloc(1, sizeof(t_job));
	if (!j) { x->busy = 0; return; }
	j->x = x;
	j->ui = GetCurrentThreadId();
	for (i = 0; i < argc && j->n < MAXFILES; i++) {
		t_symbol *p = atom_getsym(argv + i);
		if (p != gensym("")) topath(p->s_name, j->path[j->n++]);
	}
	if (j->n) ReleaseCapture();
	th = j->n ? _beginthreadex(NULL, 0, dragfile_thread, j, 0, NULL) : 0;
	if (!th) { free(j); x->busy = 0; return; }
	CloseHandle((HANDLE)th);
#endif
}

void dragfile_temp(t_dragfile *x, t_symbol *name)
{
#ifdef WIN_VERSION
	wchar_t w[MAX_PATH * 2], n[MAX_PATH], *c;
	char u[MAX_PATH * 6];
	t_atom a;
	DWORD k = GetTempPathW(MAX_PATH, w);
	if (!k || k >= MAX_PATH) return;
	GetLongPathNameW(w, w, MAX_PATH);
	topath(name->s_name, n);
	wcsncat(w, n, MAX_PATH - 1);
	CreateDirectoryW(w, NULL);
	for (c = w; *c; c++) if (*c == L'\\') *c = L'/';
	wcscat(w, L"/");
	if (!WideCharToMultiByte(CP_UTF8, 0, w, -1, u, sizeof(u), NULL, NULL)) return;
	atom_setsym(&a, gensym(u));
	outlet_anything(x->out, gensym("temp"), 1, &a);
#endif
}

void dragfile_report(t_dragfile *x)
{
	t_atom a;
	atom_setlong(&a, x->result);
	outlet_anything(x->out, gensym("drop"), 1, &a);
}

void dragfile_assist(t_dragfile *x, void *b, long m, long a, char *s)
{
	strcpy(s, m == ASSIST_INLET ? "drag <paths> while the mouse button is down, temp <name>" : "drop 1/0, temp <folder>");
}

void *dragfile_new(void)
{
	t_dragfile *x = (t_dragfile *)object_alloc(s_class);
	if (x) {
		x->out = outlet_new((t_object *)x, NULL);
		x->qelem = qelem_new((t_object *)x, (method)dragfile_report);
		x->busy = 0;
	}
	return x;
}

void dragfile_free(t_dragfile *x)
{
#ifdef WIN_VERSION
	long i;
	for (i = 0; i < 100 && x->busy; i++) Sleep(10);        // a drag still going (never seen): give it one second
#endif
	qelem_free(x->qelem);
}

void ext_main(void *r)
{
	t_class *c = class_new("cex.dragfile", (method)dragfile_new, (method)dragfile_free, sizeof(t_dragfile), NULL, 0);
	class_addmethod(c, (method)dragfile_drag, "drag", A_GIMME, 0);
	class_addmethod(c, (method)dragfile_temp, "temp", A_SYM, 0);
	class_addmethod(c, (method)dragfile_assist, "assist", A_CANT, 0);
	class_register(CLASS_BOX, c);
	s_class = c;
}
