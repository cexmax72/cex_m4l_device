// cex.bufread~ - skeleton of an MSP external that reads a buffer~ (template for the cex_ devices).
//
// in:  signal, read position 0..1 over the whole buffer (or a "set <name>" message)
// out: signal, the first channel of the buffer~ read with linear interpolation
// argument: the name of the buffer~, e.g. [cex.bufread~ ---gd]
//
// Written with the current Max SDK (max-sdk-base), as in the 2016 update of the code of
// E. Lyon, "Designing Audio Objects for Max/MSP and Pd": buffer_ref_new / buffer_ref_getobject,
// buffer_locksamples / buffer_unlocksamples, the "notify" method, dsp64 / perform64.
// The Max 5 API used in the printed book (t_buffer fields read directly, dsp / perform) is obsolete.

#include "ext.h"
#include "ext_obex.h"
#include "ext_buffer.h"
#include "z_dsp.h"

typedef struct _bufread {
	t_pxobject ob;
	t_buffer_ref *ref;     // reference to the named buffer~ (survives its deletion and re-creation)
	t_symbol *name;
} t_bufread;

static t_class *bufread_class = NULL;

void *bufread_new(t_symbol *s, long argc, t_atom *argv);
void bufread_free(t_bufread *x);
void bufread_set(t_bufread *x, t_symbol *s);
t_max_err bufread_notify(t_bufread *x, t_symbol *s, t_symbol *msg, void *sender, void *data);
void bufread_dsp64(t_bufread *x, t_object *dsp64, short *count, double samplerate, long maxvectorsize, long flags);
void bufread_perform64(t_bufread *x, t_object *dsp64, double **ins, long numins, double **outs, long numouts,
	long sampleframes, long flags, void *userparam);
void bufread_assist(t_bufread *x, void *b, long m, long a, char *s);

void ext_main(void *r)
{
	t_class *c = class_new("cex.bufread~", (method)bufread_new, (method)bufread_free, sizeof(t_bufread), 0L, A_GIMME, 0);
	class_addmethod(c, (method)bufread_dsp64, "dsp64", A_CANT, 0);
	class_addmethod(c, (method)bufread_set, "set", A_SYM, 0);
	class_addmethod(c, (method)bufread_notify, "notify", A_CANT, 0);
	class_addmethod(c, (method)bufread_assist, "assist", A_CANT, 0);
	class_dspinit(c);
	class_register(CLASS_BOX, c);
	bufread_class = c;
}

void *bufread_new(t_symbol *s, long argc, t_atom *argv)
{
	t_bufread *x = (t_bufread *)object_alloc(bufread_class);
	if (!x) return NULL;
	dsp_setup((t_pxobject *)x, 1);
	outlet_new((t_object *)x, "signal");
	x->name = (argc > 0 && atom_gettype(argv) == A_SYM) ? atom_getsym(argv) : gensym("");
	x->ref = buffer_ref_new((t_object *)x, x->name);
	return x;
}

void bufread_free(t_bufread *x)
{
	dsp_free((t_pxobject *)x);
	object_free(x->ref);
}

void bufread_set(t_bufread *x, t_symbol *s)
{
	x->name = s;
	buffer_ref_set(x->ref, s);
}

// the buffer~ tells its references when it changes (new size, new file, deleted): pass it on
t_max_err bufread_notify(t_bufread *x, t_symbol *s, t_symbol *msg, void *sender, void *data)
{
	return buffer_ref_notify(x->ref, s, msg, sender, data);
}

void bufread_dsp64(t_bufread *x, t_object *dsp64, short *count, double samplerate, long maxvectorsize, long flags)
{
	object_method(dsp64, gensym("dsp_add64"), x, bufread_perform64, 0, NULL);
}

void bufread_perform64(t_bufread *x, t_object *dsp64, double **ins, long numins, double **outs, long numouts,
	long sampleframes, long flags, void *userparam)
{
	double *in = ins[0], *out = outs[0];
	long n = sampleframes;
	t_buffer_obj *b = buffer_ref_getobject(x->ref);
	// lock the samples for this vector only; ask the size again every time (it may have changed)
	float *tab = b ? buffer_locksamples(b) : NULL;
	if (!tab) {
		while (n--) *out++ = 0.;
		return;
	}
	long frames = buffer_getframecount(b), chans = buffer_getchannelcount(b);
	if (frames < 2) {
		while (n--) *out++ = 0.;
	} else {
		while (n--) {
			double p = *in++;
			p = p < 0. ? 0. : (p > 1. ? 1. : p);
			double f = p * (double)(frames - 1);
			long i = (long)f;
			double fr = f - (double)i;
			long j = i + 1 < frames ? i + 1 : i;
			double a = tab[i * chans], c = tab[j * chans];
			*out++ = a + (c - a) * fr;
		}
	}
	buffer_unlocksamples(b);
}

void bufread_assist(t_bufread *x, void *b, long m, long a, char *s)
{
	if (m == ASSIST_INLET) sprintf(s, "(signal) read position 0..1, set <buffer~ name>");
	else sprintf(s, "(signal) buffer~ channel 1, interpolated");
}
